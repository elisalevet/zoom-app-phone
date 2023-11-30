import { React, useState } from 'react';
import Button from "react-bootstrap/Button";
import { apis, invokeZoomAppsSdk } from "../apis";
import "./ApiScrollview.css";

function SecureTransactionView() {
	
  const [secPCIReady, setPCIReady] = useState("");
  const [secRegion, setSecRegion] = useState("");
  const [secCalleeNumber, setCalleeNumber] = useState("");
  const [secCallerNumber, setCallerNumber] = useState("");
	
  const [mediaRedirectResult, setMediaRedirectResult] = useState("");
  const [mediaRedirectStatus, setMediaRedirectStatus] = useState("");
  const [mediaRedirectMessage, setMediaRedirectMessasge] = useState("");
  const [mediaRedirectAccountId, setMediaRedirectAccountId] = useState("");
  const [mediaRedirectUserId, setMediaRedirectUserId] = useState("");
  const [mediaRedirectAction, setMediaRedirectAction] = useState("");
  const [mediaRedirectEngId, setMediaRedirectEngId] = useState("");
    
  const [apiSearchText, setApiSearchText] = useState("");
  
	zoomSdk.addEventListener("onEngagementMediaRedirect", (message) => {
	  console.log("onEngagementMediaRedirect event:");
	  console.log(message);
	  
	  var mediaredirectStatus = message.MediaRedirectStatus;
	  
	  //mediaredirectStatus.linkId
	  setMediaRedirectResult("result");
	  setMediaRedirectStatus(mediaredirectStatus.status);
	  setMediaRedirectMessasge(mediaredirectStatus.failureReason);
	  setMediaRedirectAccountId(mediaredirectStatus.accountId);
	  setMediaRedirectUserId(mediaredirectStatus.userId);
	  setMediaRedirectAction(mediaredirectStatus.action);
	  setMediaRedirectEngId(mediaredirectStatus.engagementId);
	});

  const onLinkIdChange = (e) => {
    let lowerCase = e.target.value.toLowerCase();
    //setApiSearchText(lowerCase);
	setMediaRedirectResult("");
	setMediaRedirectStatus("");
  };
  
  function DisplaySecurableStatus(securableStatus) {
	  if (securableStatus){
			if (securableStatus.secureTransactionReady){
				setPCIReady(securableStatus.secureTransactionReady);
			} else {
				setPCIReady(securableStatus.notReadyReason);
			}
			setSecRegion(securableStatus.region);
			setCalleeNumber(securableStatus.calleeNumber);
			setCallerNumber(securableStatus.callerNumber);
	  }
}

  async function QueryEngagementSecurableStatus(){
    let secResult = await zoomSdk.getEngagementSecurableStatus({
		  engagementId: "",
          linkId: '2333',
		  });
    console.log(JSON.stringify(secResult.securableStatus));
	DisplaySecurableStatus(secResult.securableStatus);
  };

  async function StartMediaRedirection(){
	  var linkIdValue = document.getElementById('api-scrollview-input').value;
      let engResult = await zoomSdk.startMediaRedirection({
		  engagementId: "",
          linkId: linkIdValue,
		  });
      console.log(JSON.stringify(engResult));
	  console.log(JSON.stringify(engResult.message));
	  
	  setMediaRedirectResult("200");
	  setMediaRedirectStatus("Ok");
	  setMediaRedirectMessasge("Success");
	  setMediaRedirectAccountId("");
	  setMediaRedirectUserId("");
	  setMediaRedirectAction("");
	  setMediaRedirectEngId("");
  };
  
   const getEngagementSecurableStatusHandler = (e) => {
    console.log("getSecureStatusHandler click", e);
    QueryEngagementSecurableStatus();	
  };
  
  const startMediaRedirectionHandler = (e) => {
    console.log("startMediaRedirection click", e);
    StartMediaRedirection();
  };

  
  const filteredApis = apis?.filter((api) => {
    if (apiSearchText === '') {
      return api;
    } else {
      return api.name.toLowerCase().includes(apiSearchText);
    }
  });

  return (
    <div className="api-scrollview">
	  <h3>Secure Transaction Info</h3> 

	  <Button className="api-button" onClick={getEngagementSecurableStatusHandler} >
		getEngagementSecurableStatus
	  </Button>	
	  
	  <p>{`PCI Ready: ${secPCIReady}`}</p>
	  <p>{`region: ${secRegion}`}</p>
	  <p>{`calleeNumber: ${secCalleeNumber}`}</p>
	  <p>{`callerNumber: ${secCallerNumber}`}</p>
	  
	  <Button className="api-button" onClick={startMediaRedirectionHandler} >
		startMediaRedirection
	  </Button>	
	  
	  <input placeholder="Enter Link Id"
        onChange={onLinkIdChange}
        label="Enter"
        id="api-scrollview-input"
		value="2333"
      />
	  
	  <p>{`Account Id: ${mediaRedirectAccountId}`}</p>
	  <p>{`Action: ${mediaRedirectAction}`}</p>
	  <p>{`Engagement Id: ${mediaRedirectEngId}`}</p>
	  <p>{`User Id: ${mediaRedirectUserId}`}</p>
	  <p>{`Media Redirect status: ${mediaRedirectStatus}`}</p>
	  <p>{`Media Redirect message: ${mediaRedirectMessage}`}</p>

      <hr className="hr-scroll-border"></hr>
    </div>
  )
}

export default SecureTransactionView

export function DisplaySecurableStatusPub1() {
	console.log("DisplaySecurableStatusPub1 call");
}
