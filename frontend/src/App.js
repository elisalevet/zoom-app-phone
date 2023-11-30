/* globals zoomSdk */
import { useLocation, useHistory } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { apis } from "./apis";
import { Authorization } from "./components/Authorization";
import ApiScrollview from "./components/ApiScrollview";
import SecureTransactionView from "./components/SecureTransactionView";
import DisplaySecurableStatusPub1 from "./components/SecureTransactionView";
import Button from "react-bootstrap/Button";

import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";

let once = 0; // to prevent increasing number of event listeners being added

var currentEngagementId = "None";
var contextStorageDict = {};
const onEngagementMediaRedirectHandler = (message) => {
	
	
};

function App() {
  const history = useHistory();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [runningContext, setRunningContext] = useState(null);
  const [engagementId, setEngagementId] = useState(null);
  const [engagementName, setEngagementName] = useState(null);
  const [engagementQueue, setEngagementQueue] = useState(null);
  const [connected, setConnected] = useState(false);
  const [counter, setCounter] = useState(0);
  const [preMeeting, setPreMeeting] = useState(true); // start with pre-meeting code
  const [userContextStatus, setUserContextStatus] = useState("");
  
  const [engagementChannelTypes, setEngagementChannelTypes] = useState("");
  const [acceptTime, setAcceptTime] = useState(0);
  const [createTime, setCreateTime] = useState(0);
  const [engStatus, setEngStatus] = useState("");
  const [consumerId, setConsumerId] = useState("");
  const [consumerDisplayName, setConsumerDisplayName] = useState("");
  const [consumerNumber, setConsumerNumber] = useState("");
  const [consumerEmail, setConsumerEmail] = useState("");
  
  //const [secPCIReady, setPCIReady] = useState("");
  //const [secRegion, setSecRegion] = useState("");
  //const [secCalleeNumber, setCalleeNumber] = useState("");
  //const [secCallerNumber, setCallerNumber] = useState("");

  function DisplayEngagementInfo(engagementContext) {
    //DisplaySecurableStatusPub1();
	if (engagementContext){
		currentEngagementId = engagementContext.engagementId;
		setEngagementId(engagementContext.engagementId);
		setEngagementName(engagementContext.name);
		setEngagementQueue(engagementContext.queueName);
		setEngagementChannelTypes(engagementContext.channelType);
		setAcceptTime(engagementContext.acceptTime);
		setCreateTime(engagementContext.startTime);
		setEngStatus(engagementContext.status);
		for (let i in engagementContext.consumers){
			let consumer = engagementContext.consumers[i];
			setConsumerId(consumer.consumerId);
			setConsumerDisplayName(consumer.consumerDisplayName);
			setConsumerNumber(consumer.consumerNumber);
			setConsumerEmail(consumer.consumerEmail);
		}
	}
  }
  
  function Test1(){
	  console.log("Test1 event");
	  //DisplaySecurableStatusPub1();
  }
  
  //function DisplaySecurableStatus1(securableStatus) {
  //  if (securableStatus){
  //			if (securableStatus.secureTransactionReady){
	//			setPCIReady(securableStatus.secureTransactionReady);
		//	} else {
		//		setPCIReady(securableStatus.notReadyReason);
		//	}
		//	setSecRegion(securableStatus.region);
		//	setCalleeNumber(securableStatus.calleeNumber);
		//	setCallerNumber(securableStatus.callerNumber);
	  //}
  //}

  useEffect(() => {
    async function configureSdk() {
      // to account for the 2 hour timeout for config
      const configTimer = setTimeout(() => {
        setCounter(counter + 1);
      }, 120 * 60 * 1000);

      try {
        // Configure the JS SDK, required to call JS APIs in the Zoom App
        // These items must be selected in the Features -> Zoom App SDK -> Add APIs tool in Marketplace
        const configResponse = await zoomSdk.config({
          capabilities: [
            // apis demoed in the buttons
            ...apis.map((api) => api.name), // IMPORTANT

            // demo events
            "onSendAppInvitation",
            "onShareApp",
            "onActiveSpeakerChange",
            "onMeeting",

            // connect api and event
            "connect",
            "onConnect",
            "postMessage",
            "onMessage",
			"onEngagementEnd",
			"startMediaRedirection",
			"getEngagementContext",
			"getEngagementSecurableStatus",
			"onEngagementContextChange",
			"onEngagementMediaRedirect",

            // in-client api and event
            "authorize",
            "onAuthorized",
            "promptAuthorize",
            "getUserContext",
            "onMyUserContextChange",
            "sendAppInvitationToAllParticipants",
            "sendAppInvitation",
          ],
          version: "0.16.0",
        });
        console.log("App configured", configResponse);
        // The config method returns the running context of the Zoom App
        setRunningContext(configResponse.runningContext);
        setUserContextStatus(configResponse.auth.status);
        zoomSdk.onSendAppInvitation((data) => {
          console.log(data);
        });
        zoomSdk.onShareApp((data) => {
          console.log(data);
        });
		zoomSdk.addEventListener("onEngagementEnd", (message) => {
          console.log("onEngagementEnd event:");
		  console.log(message);
        });
		
		zoomSdk.addEventListener("onMessage", (event) => {
          console.log("onMessage event");
        });
		console.log("onMessage event installed!");
		
		zoomSdk.addEventListener("onEngagementContextChange", (message) => {
          console.log("onEngagementContextChange event:");
		  console.log(message);
		  setEngagementId(message.engagement.engagementId);
		  currentEngagementId = message.engagement.engagementId;
		  let contextValue = contextStorageDict[currentEngagementId];
		  if ((contextValue != null) && (contextValue != "")){
			  document.getElementById('engagement-context-input').value = contextValue;
		  } else {
			  document.getElementById('engagement-context-input').value = "";
		  }
        });
		//zoomSdk.addEventListener("onEngagementMediaRedirect", (message) => {
        //  console.log("onEngagementMediaRedirect event:");
		//  console.log(message);
		  //Test1();
        //});
		console.log("Engagement handlers installed!");
		
		async function QueryEngagementInfo(){
			let engResult = await zoomSdk.getEngagementContext({
				engagementId: "",
				linkId: "",
			});
			let engagementContext = engResult.engagement;
			console.log(JSON.stringify(engagementContext));
			DisplayEngagementInfo(engagementContext);
		};
		QueryEngagementInfo();
      } catch (error) {
        console.log(error);
        setError("There was an error configuring the JS SDK");
      }
      return () => {
        clearTimeout(configTimer);
      };
    }
    configureSdk();
  }, [counter]);

  // PRE-MEETING
  let on_message_handler_client = useCallback(
    (message) => {
      let content = message.payload.payload;
      if (content === "connected" && preMeeting === true) {
        console.log("Meeting instance exists.");
        zoomSdk.removeEventListener("onMessage", on_message_handler_client);
        console.log("Letting meeting instance know client's current state.");
        sendMessage(window.location.hash, "client");
        setPreMeeting(false); // client instance is finished with pre-meeting
      }
    },
    [preMeeting]
  );

  // PRE-MEETING
  useEffect(() => {
    if (runningContext === "inMainClient" && preMeeting === true) {
      zoomSdk.addEventListener("onMessage", on_message_handler_client);
    }
  }, [on_message_handler_client, preMeeting, runningContext]);

  async function sendMessage(msg, sender) {
    console.log(
      "Message sent from " + sender + " with data: " + JSON.stringify(msg)
    );
    console.log("Calling postmessage...", msg);
    await zoomSdk.postMessage({
      payload: msg,
    });
  }

  const receiveMessage = useCallback(
    (receiver, reason = "") => {
      let on_message_handler = (message) => {
        let content = message.payload.payload;
        console.log(
          "Message received " + receiver + " " + reason + ": " + content
        );
        history.push({ pathname: content });
      };
      if (once === 0) {
        zoomSdk.addEventListener("onMessage", on_message_handler);
        once = 1;
      }
    },
    [history]
  );

  useEffect(() => {
    async function connectInstances() {
      // only can call connect when in-meeting
      if (runningContext === "inMeeting") {
        zoomSdk.addEventListener("onConnect", (event) => {
          console.log("Connected");
          setConnected(true);

          // PRE-MEETING
          // first message to send after connecting instances is for the meeting
          // instance to catch up with the client instance
          if (preMeeting === true) {
            console.log("Letting client know meeting instance exists.");
            sendMessage("connected", "meeting");
            console.log("Adding message listener for client's current state.");
            let on_message_handler_mtg = (message) => {
              console.log(
                "Message from client received. Meeting instance updating its state:",
                message.payload.payload
              );
              window.location.replace(message.payload.payload);
              zoomSdk.removeEventListener("onMessage", on_message_handler_mtg);
              setPreMeeting(false); // meeting instance is finished with pre-meeting
            };
            zoomSdk.addEventListener("onMessage", on_message_handler_mtg);
          }
        });

        await zoomSdk.connect();
        console.log("Connecting...");
      }
    }

    if (connected === false) {
      console.log(runningContext, location.pathname);
      connectInstances();
    }
  }, [connected, location.pathname, preMeeting, runningContext]);

  // POST-MEETING
  useEffect(() => {
    async function communicateTabChange() {
      // only proceed with post-meeting after pre-meeting is done
      // just one-way communication from in-meeting to client
      if (runningContext === "inMeeting" && connected && preMeeting === false) {
        sendMessage(location.pathname, runningContext);
      } else if (runningContext === "inMainClient" && preMeeting === false) {
        receiveMessage(runningContext, "for tab change");
      }
    }
    communicateTabChange();
  }, [connected, location, preMeeting, receiveMessage, runningContext]);

  if (error) {
    console.log(error);
    return (
      <div className="App">
        <h1>{error.message}</h1>
      </div>
    );
  }
  
   const getEngagementContextHandler = (e) => {
	   async function queryEngagmentInfoHandler(){
		  let secResult = await zoomSdk.getEngagementSecurableStatus({
		  engagementId: "",
          linkId: "2333",
		  });
		  let engResult = await zoomSdk.getEngagementContext({
				engagementId:"1",
				linkId:"2"
			});
		  let engagementContext = engResult.engagement;
		  console.log(JSON.stringify(engagementContext));
		  currentEngagementId = engagementContext.engagementId;
		  let contextValue = contextStorageDict[currentEngagementId];
		  if ((contextValue != null) && (contextValue != "")){
			  document.getElementById('engagement-context-input').value = contextValue;
		  }
		  DisplayEngagementInfo(engagementContext);
	   }
	   console.log("getEngagementContext click", e);
	   queryEngagmentInfoHandler();
  };
  
  const onEngagementInputNoteChange = (e) => {
	if ((currentEngagementId != null) && (currentEngagementId != "")){
		contextStorageDict[currentEngagementId] = document.getElementById('engagement-context-input').value;
	}
  };

  return (
    <div className="App">
      <h1>PCIPal {user ? ` ${user.first_name} ${user.last_name}` : " Test App"}!</h1>
      <p>{`User Context Status: ${userContextStatus}`}</p>
      <p>
        {runningContext ?
          `Running Context: ${runningContext}` :
          "Configuring Zoom JavaScript SDK..."
        }
      </p>
	  
	  <Button className="api-button" onClick={getEngagementContextHandler} >
		getEngagementContext
	  </Button>	
  
	  <p>{`Engagement Id: ${engagementId}`}</p>
	  <p>{`Name: ${engagementName}`}</p>
	  <p>{`Queue: ${engagementQueue}`}</p>
	  <p>{`Channel Types: ${engagementChannelTypes}`}</p>
	  <p>{`Accept Time: ${acceptTime}`}</p>
	  <p>{`Create Time: ${createTime}`}</p>
	  <p>{`Status: ${engStatus}`}</p>
	  <p>{`Consumer Id: ${consumerId}`}</p>
	  <p>{`Consumer Name: ${consumerDisplayName}`}</p>
	  <p>{`Consumer Number: ${consumerNumber}`}</p>
	  <p>{`Consumer Email: ${consumerEmail}`}</p>
	  
	  <input placeholder="Note"
	    onChange={onEngagementInputNoteChange}
        label="Enter"
        id="engagement-context-input"
      />
	  
	  <SecureTransactionView />
	  
	  <h3>Zoom Apps API List</h3>
      <ApiScrollview />
      <Authorization
        handleError={setError}
        handleUserContextStatus={setUserContextStatus}
        handleUser={setUser}
        user={user}
        userContextStatus={userContextStatus}
      />

    </div>
  );
}

export default App;
