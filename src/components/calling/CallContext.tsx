'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Lead, CallAttempt, CallStatus, InterestStatus } from '@/types';
import { crmStore } from '@/lib/store';

interface CallContextType {
  activeCall: {
    lead: Lead;
    attempt: CallAttempt;
    status: CallStatus;
    ringingDuration: number;
    connectedDuration: number;
  } | null;
  dispositionCall: {
    lead: Lead;
    attempt: CallAttempt;
  } | null;
  isSyncingSheet: boolean;
  lastSheetSyncAt: string | null;
  syncSheetNow: (force?: boolean) => Promise<number>;
  startCall: (lead: Lead) => Promise<void>;
  endCall: () => void;
  simulateAnswer: () => void;
  simulateBusy: () => void;
  simulateNoAnswer: () => void;
  simulateFailed: () => void;
  openDispositionForLead: (lead: Lead) => void;
  closeDispositionModal: () => void;
  submitDisposition: (status: InterestStatus, notes: string, followupDate?: string, priority?: 'urgent' | 'high' | 'normal' | 'low') => void;
}

const CallContext = createContext<CallContextType | null>(null);

export const CallProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCall, setActiveCall] = useState<CallContextType['activeCall']>(null);
  const [dispositionCall, setDispositionCall] = useState<CallContextType['dispositionCall']>(null);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [lastSheetSyncAt, setLastSheetSyncAt] = useState<string | null>(null);

  const ringTimerRef = useRef<NodeJS.Timeout | null>(null);
  const connectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoSimTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncTimestampRef = useRef<string>(new Date().toISOString());
  const isPollingMobileRef = useRef<boolean>(false);
  const isPollingSheetRef = useRef<boolean>(false);

  const syncSheetNow = async (force = false): Promise<number> => {
    if (isPollingSheetRef.current) return 0;
    if (!force && typeof document !== 'undefined' && document.visibilityState !== 'visible') return 0;
    isPollingSheetRef.current = true;
    if (force) setIsSyncingSheet(true);
    try {
      const url = force
        ? `/api/telephony/sheet-sync?refresh=${Date.now()}`
        : '/api/telephony/sheet-sync';
      const sheetRes = await fetch(url, { cache: 'no-store' });
      if (sheetRes.ok) {
        const sheetData = await sheetRes.json();
        if (sheetData.calls && Array.isArray(sheetData.calls)) {
          // Only updates store & triggers UI event if new/changed calls are detected
          crmStore.syncAllSheetCalls(sheetData.calls);
          setLastSheetSyncAt(new Date().toISOString());
          return sheetData.calls.length;
        }
      }
      return 0;
    } catch {
      return 0;
    } finally {
      isPollingSheetRef.current = false;
      if (force) setIsSyncingSheet(false);
    }
  };

  // Real-time Excel / Google Sheet Sync Listener (polls every 5s cleanly, only emits UI updates when new data arrives)
  useEffect(() => {
    const pollMobileCalls = async () => {
      if (isPollingMobileRef.current) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      isPollingMobileRef.current = true;
      try {
        const res = await fetch(`/api/telephony/mobile-sync?since=${encodeURIComponent(lastSyncTimestampRef.current)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.events && Array.isArray(data.events) && data.events.length > 0) {
            lastSyncTimestampRef.current = data.timestamp || new Date().toISOString();

            for (const ev of data.events) {
              const result = crmStore.syncMobileCallLog({
                customerNumber: ev.customerNumber,
                duration: ev.duration,
                callType: ev.callType,
                timestamp: ev.timestamp,
                agentId: ev.agentId,
                agentName: ev.agentName,
              });

              if (result.lead && ev.duration > 0) {
                setDispositionCall({
                  lead: result.lead,
                  attempt: result.attempt,
                });
              }
            }
          }
        }
      } catch {
        // Silently continue polling
      } finally {
        isPollingMobileRef.current = false;
      }
    };

    // Initial sheet sync once on mount
    syncSheetNow(false);

    // Auto sync every 5 seconds (only updates UI/store when new data arrives)
    const mobileInterval = setInterval(pollMobileCalls, 5000);
    const sheetInterval = setInterval(() => {
      syncSheetNow(false);
    }, 5000);

    return () => {
      clearInterval(mobileInterval);
      clearInterval(sheetInterval);
    };
  }, []);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (ringTimerRef.current) clearInterval(ringTimerRef.current);
      if (connectTimerRef.current) clearInterval(connectTimerRef.current);
      if (autoSimTimerRef.current) clearTimeout(autoSimTimerRef.current);
    };
  }, []);

  const startCall = async (lead: Lead) => {
    if (lead.is_dnc) {
      alert('This customer is on the Do Not Contact (DNC) list. Outbound calls are prohibited.');
      return;
    }

    const currentUser = crmStore.getCurrentUser();
    const settings = crmStore.getSettings();

    // Browser click alone is NEVER counted as completed call!
    // Initialize call attempt in 'initiated' status
    const newAttempt: CallAttempt = {
      id: `call_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      lead_id: lead.id,
      customer_name: lead.name,
      customer_number: lead.phone,
      agent_id: currentUser.id,
      agent_name: currentUser.name,
      agent_number: currentUser.phone,
      provider: settings.is_demo_mode ? 'demo' : settings.telephony_provider,
      provider_call_id: `${settings.is_demo_mode ? 'DEMO' : settings.telephony_provider.toUpperCase()}-${Date.now()}`,
      status: 'initiated',
      start_time: new Date().toISOString(),
      ringing_duration: 0,
      connected_duration: 0,
      is_demo: settings.is_demo_mode,
      created_at: new Date().toISOString(),
    };

    setActiveCall({
      lead,
      attempt: newAttempt,
      status: 'initiated',
      ringingDuration: 0,
      connectedDuration: 0,
    });

    // In demo mode or live, transition to ringing after 1 second
    setTimeout(() => {
      setActiveCall((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          status: 'ringing',
          attempt: {
            ...prev.attempt,
            status: 'ringing',
            ringing_start_time: new Date().toISOString(),
          },
        };
      });

      // Start ringing timer
      ringTimerRef.current = setInterval(() => {
        setActiveCall((prev) => {
          if (!prev || prev.status !== 'ringing') return prev;
          return {
            ...prev,
            ringingDuration: prev.ringingDuration + 1,
          };
        });
      }, 1000);

      // In demo mode, automatically simulate customer answering after 5 seconds if not clicked manually
      if (settings.is_demo_mode) {
        autoSimTimerRef.current = setTimeout(() => {
          simulateAnswer();
        }, 5000);
      }
    }, 1200);
  };

  const simulateAnswer = () => {
    if (autoSimTimerRef.current) clearTimeout(autoSimTimerRef.current);
    if (ringTimerRef.current) clearInterval(ringTimerRef.current);

    setActiveCall((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        status: 'connected',
        attempt: {
          ...prev.attempt,
          status: 'connected',
          connected_start_time: new Date().toISOString(),
          ringing_duration: prev.ringingDuration,
        },
      };
    });

    // Start connected conversation timer
    connectTimerRef.current = setInterval(() => {
      setActiveCall((prev) => {
        if (!prev || prev.status !== 'connected') return prev;
        return {
          ...prev,
          connectedDuration: prev.connectedDuration + 1,
        };
      });
    }, 1000);
  };

  const simulateBusy = () => {
    finishCallWithStatus('busy');
  };

  const simulateNoAnswer = () => {
    finishCallWithStatus('no_answer');
  };

  const simulateFailed = () => {
    finishCallWithStatus('failed');
  };

  const endCall = () => {
    finishCallWithStatus('connected');
  };

  const finishCallWithStatus = (finalStatus: CallStatus) => {
    if (autoSimTimerRef.current) clearTimeout(autoSimTimerRef.current);
    if (ringTimerRef.current) clearInterval(ringTimerRef.current);
    if (connectTimerRef.current) clearInterval(connectTimerRef.current);

    if (!activeCall) return;

    const completedAttempt: CallAttempt = {
      ...activeCall.attempt,
      status: finalStatus,
      end_time: new Date().toISOString(),
      ringing_duration: activeCall.ringingDuration,
      connected_duration: finalStatus === 'connected' ? activeCall.connectedDuration : 0,
      recording_url:
        finalStatus === 'connected'
          ? 'https://smartcall-demo.s3.amazonaws.com/recordings/sample_demo.mp3'
          : undefined,
    };

    // Record the call attempt in local store
    crmStore.recordCallAttempt(completedAttempt);

    // Also persist call to Google Sheet (call log Excel) so calls made from the Web App sync across all devices
    const sheetCallType =
      finalStatus === 'no_answer'
        ? 'MISSED'
        : finalStatus === 'busy'
        ? 'REJECTED'
        : 'OUTGOING';

    fetch('/api/telephony/log-call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: completedAttempt.customer_number,
        callerName: completedAttempt.customer_name,
        duration: completedAttempt.connected_duration,
        callType: sheetCallType,
        agentName: completedAttempt.agent_name,
        timestamp: completedAttempt.start_time,
      }),
    })
      .then(() => {
        setTimeout(() => {
          syncSheetNow(true);
        }, 1500);
      })
      .catch(() => {});

    // Save for disposition modal
    setDispositionCall({
      lead: activeCall.lead,
      attempt: completedAttempt,
    });

    setActiveCall(null);
  };

  const openDispositionForLead = (lead: Lead) => {
    const cleanPhone = (lead.phone || '').replace(/\D/g, '').slice(-10);
    const attempts = crmStore.getCallAttempts();
    const matchingAttempts = attempts
      .filter(
        (a) =>
          a.lead_id === lead.id ||
          (cleanPhone.length >= 7 && (a.customer_number || '').replace(/\D/g, '').endsWith(cleanPhone))
      )
      .sort((a, b) => {
        const tA = Date.parse(a.start_time || '') || 0;
        const tB = Date.parse(b.start_time || '') || 0;
        if (tB !== tA) return tB - tA;
        return (b.sheet_row || 0) - (a.sheet_row || 0);
      });

    const latestAttempt = matchingAttempts[0] || {
      id: `call_manual_${Date.now()}`,
      lead_id: lead.id,
      customer_name: lead.name,
      customer_number: lead.phone,
      agent_id: lead.assigned_agent_id || crmStore.getCurrentUser().id,
      agent_name: lead.assigned_agent_name || crmStore.getCurrentUser().name,
      agent_number: '',
      provider: 'mobile_sim' as const,
      provider_call_id: `MANUAL-${Date.now()}`,
      status: (lead.last_call_status && lead.last_call_status !== 'never_called' ? lead.last_call_status : 'connected') as CallStatus,
      start_time: lead.last_call_at || new Date().toISOString(),
      ringing_duration: 0,
      connected_duration: lead.total_connected_duration || 0,
      is_demo: false,
      created_at: new Date().toISOString(),
    };

    setDispositionCall({
      lead,
      attempt: latestAttempt,
    });
  };

  const closeDispositionModal = () => {
    setDispositionCall(null);
  };

  const submitDisposition = (
    status: InterestStatus,
    notes: string,
    followupDate?: string,
    priority: 'urgent' | 'high' | 'normal' | 'low' = 'normal'
  ) => {
    if (!dispositionCall) return;
    const currentUser = crmStore.getCurrentUser();

    crmStore.saveDisposition({
      lead_id: dispositionCall.lead.id,
      call_attempt_id: dispositionCall.attempt.id,
      agent_id: currentUser.id,
      agent_name: currentUser.name,
      interest_status: status,
      notes,
      followup_date: followupDate,
      followup_priority: priority,
    });

    // Determine target date (IST / local YYYY-MM-DD) so duplicate numbers update ONLY on that date in Excel
    const toLocalDateStr = (iso?: string) => {
      if (!iso) return '';
      const d = new Date(iso);
      return !isNaN(d.getTime()) ? d.toLocaleDateString('en-CA') : iso.slice(0, 10);
    };

    const targetDateStr = toLocalDateStr(dispositionCall.attempt.start_time || dispositionCall.lead.last_call_at || new Date().toISOString());
    const cleanPhone = (dispositionCall.lead.phone || '').replace(/\D/g, '').slice(-10);
    const allAttempts = crmStore.getCallAttempts();

    // Match all Excel sheet rows for this phone number on the SAME date (fallback to exact attempt row)
    const sameDateAttempts = allAttempts.filter((a) => {
      const aPhone = (a.customer_number || '').replace(/\D/g, '').slice(-10);
      if (!cleanPhone || aPhone !== cleanPhone) return false;
      return toLocalDateStr(a.start_time) === targetDateStr;
    });

    const rowsToUpdate = new Set<number>();
    if (dispositionCall.attempt.sheet_row) {
      rowsToUpdate.add(dispositionCall.attempt.sheet_row);
    }

    for (const a of sameDateAttempts) {
      try {
        crmStore.updateCallAttempt(a.id, { disposition: status });
      } catch {
        // ignore
      }
      if (a.sheet_row) {
        rowsToUpdate.add(a.sheet_row);
      }
    }

    const attemptId = dispositionCall.attempt.id;
    try {
      crmStore.updateCallAttempt(attemptId, { disposition: status });
    } catch {
      // Manual placeholder attempt may not be stored in callAttempts
    }

    // Sync each matching sheetRow on that specific date to Google Apps Script & API
    const rowList = rowsToUpdate.size > 0 ? Array.from(rowsToUpdate) : [dispositionCall.attempt.sheet_row];
    for (const rowNum of rowList) {
      const dispBody = JSON.stringify({
        action: 'UPDATE_DISPOSITION',
        phone: dispositionCall.lead.phone,
        row: rowNum,
        callDate: targetDateStr,
        disposition: status,
        callId: attemptId,
      });

      // Direct optimistic POST to Call Log Apps Script (exact row) + API route for Final Log date-wise row lookup
      fetch('https://script.google.com/macros/s/AKfycbwkV3ZgXda-H1q0tNDKH6iUKmErjnlps1jHIDsEfpDIyNW6CjfjGBH7hTpjigC3wG3oMg/exec', {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: dispBody,
      }).catch(() => {});

      fetch('/api/telephony/update-disposition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: dispositionCall.lead.phone,
          sheetRow: rowNum,
          callDate: targetDateStr,
          disposition: status,
          callId: attemptId,
        }),
      }).catch(() => {});
    }

    setDispositionCall(null);
  };

  return (
    <CallContext.Provider
      value={{
        activeCall,
        dispositionCall,
        isSyncingSheet,
        lastSheetSyncAt,
        syncSheetNow,
        startCall,
        endCall,
        simulateAnswer,
        simulateBusy,
        simulateNoAnswer,
        simulateFailed,
        openDispositionForLead,
        closeDispositionModal,
        submitDisposition,
      }}
    >
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) throw new Error('useCall must be used within CallProvider');
  return context;
};

