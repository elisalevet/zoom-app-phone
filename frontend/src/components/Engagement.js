/* globals zoomSdk */
import { useState, useEffect, useCallback, useRef } from 'react';
import "./Engagement.css"
//this file is the main one rendered for the Zoom Phone App. Can be changed to according to product

function Engagement({ configureSdk }) {
  const [callId, setCallId] = useState("");
  const [callerNumber, setCallerNumber] = useState("");
  const [callerName, setCallerName] = useState("");
  const [callerEmail, setCallerEmail] = useState("");
  const [callStatus, setCallStatus] = useState("")
  const [callDirection, setCallDirection] = useState("");
  const [testMode, setTestMode] = useState(false);
  const [aiCallSummary, setAiCallSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState(null);
  const [callLog, setCallLog] = useState([]);

  // Define fetchAICallSummary at component level so it's accessible everywhere
  const fetchAICallSummary = useCallback(async (callIdToFetch) => {
    try {
      console.log("=== FETCH AI CALL SUMMARY START ===");
      console.log("callIdToFetch:", callIdToFetch);
      console.log("Setting loadingSummary to true");
      setLoadingSummary(true);
      setSummaryError(null);

      console.log('Fetching AI Call Summary for call:', callIdToFetch);

      // Get user ID - in Phone context, we can extract it from the phone context
      console.log("Getting phone context to extract user ID...");
      const phoneContext = await zoomSdk.callZoomApi("getPhoneContext");
      console.log("Phone context for user ID:", JSON.stringify(phoneContext, null, 2));

      // Extract userId from the callee (the Zoom Phone user receiving/making the call)
      const context = phoneContext.phoneContext || phoneContext;
      const callObj = context.callObject || {};
      const callee = callObj.callee || {};
      const userId = callee.userId;

      if (!userId) {
        throw new Error('Unable to get user ID from phone context');
      }

      console.log('User ID extracted from phone context:', userId);

      // Call backend proxy to fetch AI summary
      // Note: The AI summary might not be immediately available, may need to retry
      // The aiCallSummaryId is typically the same as callId or recording ID
      const apiUrl = `/zoom/api/phone/user/${userId}/ai_call_summary/${callIdToFetch}`;
      console.log("Fetching from URL:", apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", [...response.headers.entries()]);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AI Summary API Error:', response.status, errorText);

        if (response.status === 404) {
          console.log("Setting summaryError for 404");
          setSummaryError('AI summary not yet available. Please wait a few moments and click "Fetch AI Summary".');
        } else {
          throw new Error(`Failed to fetch AI summary: ${response.status}`);
        }
        console.log("Returning after error");
        return;
      }

      const summaryData = await response.json();
      console.log('AI Call Summary received:', JSON.stringify(summaryData, null, 2));
      console.log('Setting aiCallSummary state with data');
      setAiCallSummary(summaryData);
      console.log("aiCallSummary state should now be set");

    } catch (error) {
      console.error('Error fetching AI call summary:', error);
      console.error('Error stack:', error.stack);
      console.log("Setting summaryError:", error.message);
      setSummaryError(error.message || 'Failed to fetch call summary');
    } finally {
      console.log("Setting loadingSummary to false");
      setLoadingSummary(false);
      console.log("=== FETCH AI CALL SUMMARY END ===");
    }
  }, []);

  // Fetch call direction from Call History API (more reliable than SDK)
  const fetchCallDirectionFromAPI = useCallback(async (callId, userId) => {
    console.log("=== FETCH CALL DIRECTION FROM API ===");
    console.log("Call ID:", callId);
    console.log("User ID:", userId);
    try {
      const apiUrl = `/zoom/api/v2/phone/users/${userId}/call_history/${callId}`;
      console.log("Fetching call history from URL:", apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      });

      if (!response.ok) {
        console.error(`API error fetching call direction: ${response.status}`);
        return null;
      }

      const data = await response.json();
      console.log("Call history data received:", data);
      console.log("API Direction:", data.direction);
      console.log("API Event:", data.event);

      // Return direction info from API
      return {
        direction: data.direction, // "inbound" or "outbound"
        event: data.event, // "incoming" or "outgoing"
        callerName: data.caller_name,
        callerNumber: data.caller_did_number,
        calleeName: data.callee_name,
        calleeNumber: data.callee_did_number
      };
    } catch (error) {
      console.error('Error fetching call direction from API:', error);
      return null;
    }
  }, []);

  const enableTestMode = () => {
    setTestMode(true);
    setCallId("test-call-0693c5e8f56d9117d94");
    setCallerNumber("+15189779600");
    setCallerName("Test Caller");
    setCallDirection("Inbound");
    setCallStatus("Active");
    setCallerEmail("test@example.com");
  };

  const [sdkConfigured, setSdkConfigured] = useState(false);

  // Use refs to access latest values in event handlers without causing re-registrations
  const callIdRef = useRef(callId);
  const callStatusRef = useRef(callStatus);

  useEffect(() => {
    callIdRef.current = callId;
    callStatusRef.current = callStatus;
  }, [callId, callStatus]);

  useEffect(() => {
    const load = async () => {
      try {
        await configureSdk();
        setSdkConfigured(true); // Mark SDK as configured

        const phoneContext = await zoomSdk.callZoomApi("getPhoneContext");
        console.log('PHONE CONTEXT - Full Response:', JSON.stringify(phoneContext, null, 2));

        // Check different possible response structures
        if (phoneContext) {
          // Log all keys to see what's available
          console.log('Available keys:', Object.keys(phoneContext));

          // Try different possible structures
          const context = phoneContext.phoneContext || phoneContext;

          console.log('Call Status:', context.callStatus);
          console.log('Active Tab:', context.activeTab);
          console.log('Call ID:', context.callId);
          console.log('Call ID exists?', !!context.callId);
          console.log('Call ID length:', context.callId?.length);
          console.log('Checking conditions...');
          console.log('  - callStatus exists?', !!context.callStatus);
          console.log('  - callStatus !== Idle?', context.callStatus !== 'Idle');
          console.log('  - callId exists?', !!context.callId);
          console.log('  - activeTab:', context.activeTab);

          // Check if callEndTime exists - this indicates it's historical data
          const callObj = context.callObject || {};
          const hasCallEndTime = !!callObj.callEndTime;

          console.log('  - callEndTime:', callObj.callEndTime);
          console.log('  - hasCallEndTime:', hasCallEndTime);

          // If on History tab with callEndTime, check if the call actually ended in the past
          if (context.activeTab === 'History' && hasCallEndTime) {
            // Parse callEndTime - Zoom format is "2025-12-17 17:01:29"
            // Need to convert to ISO format for proper parsing
            const callEndTimeStr = callObj.callEndTime.replace(' ', 'T');
            const callEndTime = new Date(callEndTimeStr);
            const now = new Date();
            const secondsSinceEnd = (now - callEndTime) / 1000;

            console.log('>>> CHECKING HISTORY TAB CALL <<<');
            console.log('  callEndTime:', callObj.callEndTime);
            console.log('  callEndTime parsed:', callEndTime);
            console.log('  now:', now);
            console.log('  secondsSinceEnd:', secondsSinceEnd);
            console.log('  callStatus from Zoom:', context.callStatus);

            // If call ended more than 2 seconds ago, it's definitely ended (not live)
            if (secondsSinceEnd > 2) {
              console.log('>>> DETECTED ENDED CALL (call ended in the past) <<<');
              // This is an ended call - process it to show the summary
              // Don't return - let it fall through to process as an ended call
              // Override the status to reflect reality
              context.callStatus = 'ended';
            } else {
              console.log('>>> DETECTED RECENT CALL END - Waiting for events <<<');
              setCallStatus('Idle'); // Set to Idle temporarily
              return; // Exit early - wait for events to update
            }
          }

          // Active call = has callId, not Idle status
          // But if we set status to 'ended', we should process it as an ended call
          const isActiveCall = context.callStatus &&
                               context.callStatus !== 'Idle' &&
                               context.callStatus !== 'ended' &&
                               context.callId &&
                               context.callId.trim() !== '';

          const isEndedCall = context.callStatus === 'ended' &&
                              context.callId &&
                              context.callId.trim() !== '';

          console.log('  - isActiveCall:', isActiveCall);
          console.log('  - isEndedCall:', isEndedCall);

          if (isActiveCall || isEndedCall) {
            if (isActiveCall) {
              console.log('Active call detected (live call)!');
            } else {
              console.log('Ended call detected on initial load!');
            }

            // Access data from callObject
            const callObj = context.callObject || {};
            const caller = callObj.caller || {};
            const callee = callObj.callee || {};

            console.log('Call Object:', callObj);
            console.log('Caller:', caller);
            console.log('Callee:', callee);
            console.log('Direction from Zoom:', context.direction);
            console.log('callStatus from context:', context.callStatus);
            console.log('Caller extensionType:', caller.extensionType);
            console.log('Caller extensionId:', caller.extensionId);
            console.log('Callee extensionType:', callee.extensionType);
            console.log('Callee extensionId:', callee.extensionId);

            // Set call information
            setCallId(context.callId);
            setCallStatus(context.callStatus);

            // Use callStatus field to determine direction
            // callStatus might be "incoming", "outgoing", "ringing", "answered", "ended", etc.
            let detectedDirection;
            let externalNumber;
            let externalName;

            console.log('Direction determination:');
            console.log('  - context.callStatus:', context.callStatus);
            console.log('  - context.direction:', context.direction);

            // Check if callStatus contains direction info
            if (context.callStatus && typeof context.callStatus === 'string') {
              const statusLower = context.callStatus.toLowerCase();
              if (statusLower.includes('incoming') || statusLower === 'inbound') {
                detectedDirection = "Inbound";
                externalNumber = caller.phoneNumber;
                externalName = caller.name || caller.phoneNumber;
                console.log('Detected: Inbound (from callStatus)');
              } else if (statusLower.includes('outgoing') || statusLower === 'outbound') {
                detectedDirection = "Outbound";
                externalNumber = callee.phoneNumber;
                externalName = callee.name || callee.phoneNumber;
                console.log('Detected: Outbound (from callStatus)');
              }
            }

            // Fallback to context.direction if callStatus doesn't contain direction
            if (!detectedDirection && context.direction) {
              const directionLower = context.direction.toLowerCase();
              if (directionLower === 'inbound' || directionLower === 'incoming') {
                detectedDirection = "Inbound";
                externalNumber = caller.phoneNumber;
                externalName = caller.name || caller.phoneNumber;
                console.log('Detected: Inbound (from context.direction)');
              } else if (directionLower === 'outbound' || directionLower === 'outgoing') {
                detectedDirection = "Outbound";
                externalNumber = callee.phoneNumber;
                externalName = callee.name || callee.phoneNumber;
                console.log('Detected: Outbound (from context.direction)');
              }
            }

            // Final fallback: use extensionType logic
            if (!detectedDirection) {
              const callerIsExternal = caller.extensionType === "Unknown Extension Type";
              const calleeIsExternal = callee.extensionType === "Unknown Extension Type";

              console.log('  - Fallback to extensionType check');
              console.log('  - callerIsExternal:', callerIsExternal);
              console.log('  - calleeIsExternal:', calleeIsExternal);

              if (callerIsExternal && !calleeIsExternal) {
                detectedDirection = "Inbound";
                externalNumber = caller.phoneNumber;
                externalName = caller.name || caller.phoneNumber;
                console.log('Detected: Inbound (caller is external - fallback)');
              } else if (calleeIsExternal && !callerIsExternal) {
                detectedDirection = "Outbound";
                externalNumber = callee.phoneNumber;
                externalName = callee.name || callee.phoneNumber;
                console.log('Detected: Outbound (callee is external - fallback)');
              } else {
                detectedDirection = "Unknown";
                externalNumber = caller.phoneNumber || callee.phoneNumber;
                externalName = caller.name || callee.name || "Unknown";
                console.log('Could not determine direction');
              }
            }

            setCallDirection(detectedDirection);
            setCallerNumber(externalNumber || "Not available");
            setCallerName(externalName || "Unknown");
            setCallerEmail("");

            console.log('Final direction set:', callerIsExternal && !calleeIsExternal ? 'Inbound' : (calleeIsExternal && !callerIsExternal ? 'Outbound' : (context.direction || 'Unknown')));
            console.log('Populated data:', {
              callId: context.callId,
              callerNumber: callerIsExternal && !calleeIsExternal ? caller.phoneNumber : callee.phoneNumber,
              callerIsExternal,
              calleeIsExternal
            });

            // Check if this is actually an ended call (viewing History tab OR status was set to 'ended')
            if ((context.activeTab === 'History' && callObj.callEndTime) || context.callStatus === 'ended') {
              console.log("=== CALL ALREADY ENDED (detected on initial load) ===");
              console.log("callEndTime:", callObj.callEndTime);
              console.log("callStatus:", context.callStatus);
              setCallStatus("ended");

              // Log call start and end
              const callStartLog = {
                timestamp: callObj.answerStartTime || new Date().toISOString(),
                event: 'Call Started',
                callId: context.callId,
                callerNumber: isInbound ? caller.phoneNumber : callee.phoneNumber,
                callerName: isInbound ? (caller.name || "Unknown") : (callee.name || "Unknown"),
                direction: context.direction,
                status: 'Ended'
              };
              const callEndLog = {
                timestamp: callObj.callEndTime,
                event: 'Call Ended',
                callId: context.callId,
                duration: 'See call history'
              };
              setCallLog([callStartLog, callEndLog]);

              // Fetch AI summary for this ended call
              console.log("Fetching AI summary for already-ended call:", context.callId);
              fetchAICallSummary(context.callId);
            } else {
              // Log call start for active call
              const callStartLog = {
                timestamp: new Date().toISOString(),
                event: 'Call Started',
                callId: context.callId,
                callerNumber: isInbound ? caller.phoneNumber : callee.phoneNumber,
                callerName: isInbound ? (caller.name || "Unknown") : (callee.name || "Unknown"),
                direction: context.direction,
                status: context.callStatus
              };
              setCallLog(prev => [...prev, callStartLog]);
              console.log('Call Start Log:', callStartLog);
            }

          } else {
            console.warn('No active call detected. Call Status:', context.callStatus);
            console.warn('Please open this app during an active phone call.');
            // Don't set test data - leave fields empty to show user needs to be on a call
            setCallStatus(context.callStatus || "Idle");
          }
        }

      } catch (error) {
        console.error("Error getting phone context: ", error);
        console.error("Error details:", JSON.stringify(error, null, 2));
      }
    };
    load();
  }, [configureSdk]);

  useEffect(() => {
    // Only register event listeners after SDK is configured
    if (!sdkConfigured) {
      console.log("=== SDK NOT YET CONFIGURED - SKIPPING EVENT LISTENER REGISTRATION ===");
      return;
    }

    // Poll phone context every 2 seconds while there's an active call
    const pollInterval = setInterval(async () => {
      if (callIdRef.current && callStatusRef.current !== 'ended') {
        console.log(">>> POLLING: Checking phone context for active call <<<");
        try {
          const phoneContext = await zoomSdk.callZoomApi("getPhoneContext");
          const context = phoneContext.phoneContext || phoneContext;

          console.log(">>> POLL RESULT: callId from context:", context.callId, "tracked callId:", callIdRef.current, "<<<");

          // Check if callId changed or disappeared (call ended)
          if (context.callId !== callIdRef.current || !context.callId || context.callId === '') {
            console.log("=======================================================");
            console.log("=== CALL ENDED DETECTED (callId changed/disappeared) ===");
            console.log("Event timestamp:", new Date().toLocaleTimeString());
            console.log("=======================================================");
            console.log("Previous callId:", callIdRef.current);
            console.log("New callId:", context.callId);

            if (callStatusRef.current !== 'ended') {
              setCallStatus("ended");

              const callEndLog = {
                timestamp: new Date().toISOString(),
                event: 'Call Ended',
                callId: callIdRef.current,
                duration: 'See call history'
              };
              setCallLog(prev => [...prev, callEndLog]);

              // Fetch AI summary
              if (callIdRef.current) {
                console.log("Fetching AI summary for ended call:", callIdRef.current);
                fetchAICallSummary(callIdRef.current);
              }
            }
            return; // Exit early
          }

          // If we have a callId tracked and it matches, process normally
          if (context.callId === callIdRef.current) {
            const callObj = context.callObject || {};
            const hasCallEndTime = !!callObj.callEndTime;

            console.log(">>> POLL RESULT: callId:", context.callId, "hasCallEndTime:", hasCallEndTime, "<<<");

            // Manually trigger the context handler to process this
            handlePhoneContext({ phoneContext: context });
          }
        } catch (error) {
          console.error("Error polling phone context:", error);
        }
      }
    }, 2000); // Poll every 2 seconds

    const handlePhoneContext = async (event) => {
      try {
        console.log("=== onPhoneContext EVENT FIRED ===");
        console.log("Event timestamp:", new Date().toLocaleTimeString());
        console.log("Phone context event received:", JSON.stringify(event, null, 2));
        const context = event.phoneContext || event;

        // Access data from callObject
        const callObj = context.callObject || {};
        const caller = callObj.caller || {};
        const callee = callObj.callee || {};

        console.log('handlePhoneContext - Active call check:');
        console.log('  - callId:', context.callId);
        console.log('  - callStatus:', context.callStatus);
        console.log('  - activeTab:', context.activeTab);
        console.log('  - callEndTime:', callObj.callEndTime);

        // Trust callStatus from Zoom - if it says "Active", it's an active call
        // Even if there's historical callEndTime data present
        const isActiveCall = context.callStatus &&
                             context.callStatus !== 'Idle' &&
                             context.callId &&
                             context.callId.trim() !== '';

        console.log('  - isActiveCall:', isActiveCall);

        if (isActiveCall) {
          console.log("Updating with active call data");

          // Set call information
          setCallId(context.callId);
          setCallStatus(context.callStatus);

          // Fetch direction from Call History API (most reliable source)
          console.log('Fetching call direction from API...');
          const apiDirectionData = await fetchCallDirectionFromAPI(context.callId, context.callObject?.callee?.userId || 'me');

          let detectedDirection;
          let externalNumber;
          let externalName;

          if (apiDirectionData) {
            // Use API direction data (most reliable)
            console.log('Using direction from API:', apiDirectionData.direction);

            if (apiDirectionData.direction === 'inbound' || apiDirectionData.event === 'incoming') {
              detectedDirection = "Inbound";
              externalNumber = apiDirectionData.callerNumber;
              externalName = apiDirectionData.callerName || apiDirectionData.callerNumber;
              console.log('Event Detected: Inbound (from API)');
            } else if (apiDirectionData.direction === 'outbound' || apiDirectionData.event === 'outgoing') {
              detectedDirection = "Outbound";
              externalNumber = apiDirectionData.calleeNumber;
              externalName = apiDirectionData.calleeName || apiDirectionData.calleeNumber;
              console.log('Event Detected: Outbound (from API)');
            } else {
              detectedDirection = "Unknown";
              externalNumber = apiDirectionData.callerNumber || apiDirectionData.calleeNumber;
              externalName = apiDirectionData.callerName || apiDirectionData.calleeName || "Unknown";
            }
          } else {
            // Fallback to SDK data if API fails
            console.log('API fetch failed, falling back to SDK data');
            console.log('Event Direction determination:');
            console.log('  - context.callStatus:', context.callStatus);
            console.log('  - context.direction:', context.direction);

            // Use extensionType logic as fallback
            const callerIsExternal = caller.extensionType === "Unknown Extension Type";
            const calleeIsExternal = callee.extensionType === "Unknown Extension Type";

            console.log('  - callerIsExternal:', callerIsExternal);
            console.log('  - calleeIsExternal:', calleeIsExternal);

            if (callerIsExternal && !calleeIsExternal) {
              detectedDirection = "Inbound";
              externalNumber = caller.phoneNumber;
              externalName = caller.name || caller.phoneNumber;
              console.log('Event Detected: Inbound (caller is external - fallback)');
            } else if (calleeIsExternal && !callerIsExternal) {
              detectedDirection = "Outbound";
              externalNumber = callee.phoneNumber;
              externalName = callee.name || callee.phoneNumber;
              console.log('Event Detected: Outbound (callee is external - fallback)');
            } else {
              detectedDirection = "Unknown";
              externalNumber = caller.phoneNumber || callee.phoneNumber;
              externalName = caller.name || callee.name || "Unknown";
              console.log('Event Could not determine direction');
            }
          }

          setCallDirection(detectedDirection);
          setCallerNumber(externalNumber || "Not available");
          setCallerName(externalName || "Unknown");
          setCallerEmail("");

          // Log call start if this is the first time we're seeing this call
          if (callIdRef.current !== context.callId) {
            const callStartLog = {
              timestamp: callObj.answerStartTime || new Date().toISOString(),
              event: 'Call Started (via event)',
              callId: context.callId,
              callerNumber: externalNumber,
              callerName: externalName,
              direction: detectedDirection,
              status: context.callStatus
            };
            setCallLog(prev => [...prev, callStartLog]);
            console.log('Call Start Log (from event):', callStartLog);
          }
        }

        // Note: Call end detection is now handled by polling (see pollInterval above)
        // The polling checks if callId changes or disappears, which is more reliable
        // than trying to track callEndTime changes
      } catch (e) {
        console.error("Error handling phone context:", e);
      }
    };

    const handlePhoneCalleeAnswered = (event) => {
      try {
        console.log("Phone callee answered:", event);
        setCallStatus("answered");
      } catch (e) {
        console.error("Error handling phone callee answered:", e);
      }
    };

    const handlePhoneCalleeRejected = (event) => {
      try {
        console.log("Phone callee rejected:", event);
        setCallStatus("rejected");
      } catch (e) {
        console.error("Error handling phone callee rejected:", e);
      }
    };

    const handlePhoneCallEnded = async (event) => {
      try {
        console.log("=======================================================");
        console.log("=== onPhoneCallEnded EVENT FIRED ===");
        console.log("Event timestamp:", new Date().toLocaleTimeString());
        console.log("=======================================================");
        console.log("Event data:", JSON.stringify(event, null, 2));
        console.log("Current callId from ref:", callIdRef.current);
        console.log("Current callStatus from ref:", callStatusRef.current);
        console.log("Setting callStatus to 'ended'");
        setCallStatus("ended");

        // Log call end
        const callEndLog = {
          timestamp: new Date().toISOString(),
          event: 'Call Ended',
          callId: callIdRef.current,
          duration: event.duration || 'N/A'
        };
        setCallLog(prev => [...prev, callEndLog]);
        console.log('Call End Log:', callEndLog);

        // Fetch AI Call Summary
        console.log("About to fetch AI summary for callId:", callIdRef.current);
        if (callIdRef.current) {
          console.log("Calling fetchAICallSummary with callId:", callIdRef.current);
          await fetchAICallSummary(callIdRef.current);
          console.log("fetchAICallSummary completed");
        } else {
          console.warn("No callId available, cannot fetch AI summary");
        }
      } catch (e) {
        console.error("Error handling phone call ended:", e);
        console.error("Error stack:", e.stack);
      }
    };

    console.log("=======================================================");
    console.log("=== REGISTERING PHONE EVENT LISTENERS ===");
    console.log("SDK Configured:", sdkConfigured);
    console.log("Registering the following event listeners:");
    console.log("  1. onPhoneContext");
    console.log("  2. onPhoneCalleeAnswered");
    console.log("  3. onPhoneCalleeRejected");
    console.log("  4. onPhoneCallEnded");
    console.log("=======================================================");

    zoomSdk.addEventListener("onPhoneContext", handlePhoneContext);
    zoomSdk.addEventListener("onPhoneCalleeAnswered", handlePhoneCalleeAnswered);
    zoomSdk.addEventListener("onPhoneCalleeRejected", handlePhoneCalleeRejected);
    zoomSdk.addEventListener("onPhoneCallEnded", handlePhoneCallEnded);

    console.log("✓ All event listeners registered successfully");

    // Manually trigger a phone context check to populate data if there's an active call
    console.log("=== MANUALLY CHECKING PHONE CONTEXT AFTER EVENT REGISTRATION ===");
    zoomSdk.callZoomApi("getPhoneContext")
      .then(phoneContext => {
        console.log("Manual phone context check result:", JSON.stringify(phoneContext, null, 2));
        // Manually call the handler with the context
        const context = phoneContext.phoneContext || phoneContext;
        handlePhoneContext({ phoneContext: context });
      })
      .catch(err => {
        console.error("Error in manual phone context check:", err);
      });

    return () => {
      console.log("=== REMOVING PHONE EVENT LISTENERS ===");
      clearInterval(pollInterval);
      zoomSdk.removeEventListener("onPhoneContext", handlePhoneContext);
      zoomSdk.removeEventListener("onPhoneCalleeAnswered", handlePhoneCalleeAnswered);
      zoomSdk.removeEventListener("onPhoneCalleeRejected", handlePhoneCalleeRejected);
      zoomSdk.removeEventListener("onPhoneCallEnded", handlePhoneCallEnded);
    };
  }, [sdkConfigured, fetchAICallSummary]);

  return (
  <div>
      <div className="creationForm">
        <h1>Zoom Phone Call Summary</h1>
        <h3>View call details and AI-generated summaries for your phone calls</h3>

        {/* Call Log Section */}
        {callLog.length > 0 && (
          <div style={{
            padding: "15px",
            backgroundColor: "#f8f9fa",
            border: "1px solid #dee2e6",
            borderRadius: "5px",
            marginBottom: "20px"
          }}>
            <h4 style={{ marginTop: 0 }}>Call Activity Log</h4>
            {callLog.map((log, index) => (
              <div key={index} style={{
                marginBottom: "10px",
                paddingBottom: "10px",
                borderBottom: index < callLog.length - 1 ? "1px solid #dee2e6" : "none"
              }}>
                <strong>{log.event}</strong> - {new Date(log.timestamp).toLocaleTimeString()}
                {log.callerNumber && <div>Caller: {log.callerName} ({log.callerNumber})</div>}
                {log.direction && <div>Direction: {log.direction}</div>}
                {log.duration && <div>Duration: {log.duration}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Debug Info - Remove this after testing */}
        <div style={{
          padding: "10px",
          backgroundColor: "#fff3cd",
          border: "1px solid #ffc107",
          borderRadius: "5px",
          marginBottom: "20px",
          fontSize: "12px"
        }}>
          <strong>Debug Info:</strong>
          <div>loadingSummary: {String(loadingSummary)}</div>
          <div>aiCallSummary: {aiCallSummary ? "Has data" : "null"}</div>
          <div>summaryError: {summaryError || "null"}</div>
          <div>callId: {callId || "null"}</div>
          <div>callStatus: {callStatus || "null"}</div>
          <div>Should show blue box: {String(loadingSummary || aiCallSummary || summaryError)}</div>
        </div>

        {/* Manual Fetch Button */}
        {callId && callStatus === "ended" && (
          <div style={{ marginBottom: "20px" }}>
            <button
              type="button"
              onClick={() => {
                console.log("Manual fetch button clicked");
                console.log("Current callId:", callId);
                fetchAICallSummary(callId);
              }}
              style={{
                padding: "10px 20px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px"
              }}
            >
              Fetch AI Summary
            </button>
          </div>
        )}

        {/* AI Call Summary Section */}
        {(loadingSummary || aiCallSummary || summaryError) && (
          <div style={{
            padding: "15px",
            backgroundColor: "#e7f3ff",
            border: "1px solid #b3d7ff",
            borderRadius: "5px",
            marginBottom: "20px"
          }}>
            <h4 style={{ marginTop: 0 }}>AI Call Summary</h4>

            {loadingSummary && (
              <div>Loading AI summary...</div>
            )}

            {summaryError && (
              <div style={{ color: "#856404" }}>
                {summaryError}
              </div>
            )}

            {aiCallSummary && (
              <div>
                {aiCallSummary.summary && (
                  <div style={{ marginBottom: "15px" }}>
                    <strong>Summary:</strong>
                    <p style={{ margin: "5px 0" }}>{aiCallSummary.summary}</p>
                  </div>
                )}

                {aiCallSummary.action_items && aiCallSummary.action_items.length > 0 && (
                  <div style={{ marginBottom: "15px" }}>
                    <strong>Action Items:</strong>
                    <ul style={{ margin: "5px 0", paddingLeft: "20px" }}>
                      {aiCallSummary.action_items.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiCallSummary.next_steps && aiCallSummary.next_steps.length > 0 && (
                  <div style={{ marginBottom: "15px" }}>
                    <strong>Next Steps:</strong>
                    <ul style={{ margin: "5px 0", paddingLeft: "20px" }}>
                      {aiCallSummary.next_steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiCallSummary.keywords && aiCallSummary.keywords.length > 0 && (
                  <div>
                    <strong>Keywords:</strong>
                    <div style={{ marginTop: "5px" }}>
                      {aiCallSummary.keywords.map((keyword, idx) => (
                        <span key={idx} style={{
                          display: "inline-block",
                          padding: "4px 8px",
                          margin: "2px",
                          backgroundColor: "#d1ecf1",
                          borderRadius: "3px",
                          fontSize: "12px"
                        }}>
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!callId && (
          <div style={{
            padding: "15px",
            backgroundColor: "#fff3cd",
            border: "1px solid #ffc107",
            borderRadius: "5px",
            marginBottom: "20px",
            color: "#856404"
          }}>
            <strong>⚠️ No Active Call Detected</strong>
            <p style={{ margin: "5px 0 0 0" }}>
              Please start or answer a phone call, then open this app during the call to see call details populated automatically.
            </p>
            <button
              type="button"
              onClick={enableTestMode}
              style={{
                marginTop: "10px",
                padding: "8px 15px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Enable Test Mode (for demo purposes)
            </button>
          </div>
        )}

        {testMode && callId && (
          <div style={{
            padding: "10px",
            backgroundColor: "#d4edda",
            border: "1px solid #c3e6cb",
            borderRadius: "5px",
            marginBottom: "15px",
            color: "#155724",
            fontSize: "14px"
          }}>
            <strong>✓ Test Mode Active</strong> - Using sample call data for testing
          </div>
        )}

        {/* Call Information Display */}
        {callId && (
          <div className="input-types" style={{
            padding: "20px",
            backgroundColor: "#ffffff",
            border: "1px solid #dee2e6",
            borderRadius: "5px",
            marginBottom: "20px"
          }}>
            <h3 style={{ marginTop: 0 }}>Call Information</h3>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>Call ID</label>
              <input
                type="text"
                value={callId}
                readOnly
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  backgroundColor: "#e9ecef"
                }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>Caller Number</label>
              <input
                type="text"
                value={callerNumber}
                readOnly
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  backgroundColor: "#e9ecef"
                }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>Caller Name</label>
              <input
                type="text"
                value={callerName}
                readOnly
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  backgroundColor: "#e9ecef"
                }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>Call Direction</label>
              <input
                type="text"
                value={callDirection}
                readOnly
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  backgroundColor: "#e9ecef"
                }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "5px" }}>Call Status</label>
              <input
                type="text"
                value={callStatus}
                readOnly
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  backgroundColor: "#e9ecef"
                }}
              />
            </div>
          </div>
        )}
      </div>
  </div>
);
}

export default Engagement;
