import { React, useState, useEffect } from 'react';
import "./Engagement.css"
//this file is the main one rendered for the Zoom App. Can be changed to according to product 

function Engagement({ configureSdk }) {
  const [engagementId, setEngagementId] = useState("");
  const [consumerNumber, setConsumerNumber] = useState("");
  const [consumerName, setConsumerName] = useState("");
  const [consumerEmail, setConsumerEmail] = useState("");
  const [engageamentStatus, setEngagementStatus] = useState("")
  const [engagementContext, setEngagementContext] = useState("");
  const [itemCreated, setItemCreated] = useState(false);
  const [workItem, setWorkItem] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    orderNumber: "", 
    description: "",
    date: "",
    contactMethod: "",
    range: 50,
    priority: "1",
  });

  const handleChange = (field, value) => {
    const updatedData = { ...formData, [field]: value };
    setFormData(updatedData);
  };


  const handleSubmit = async (e) => {
  e.preventDefault(); // prevent default form submission

  try {
    //router to use is denoted by path 
    const response = await fetch('/contactcenter/fetch-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        work_item_variables: {
          work_item_name: formData.name,
          work_item_desc: formData.description,
          work_item_due_date: `${formData.date}T00:00:00Z`, 
          work_item_priority: formData.priority, 
          work_item_origin: `Engagement: ${engagementId}`
        }, 
        flow: {
          flow_entry_id: "KbeXyIUvTne4rjyhz6ITrg"
        },
        channels: [{
          channel: "work_item", 
          channel_source: "API"
        }],
        consumers: [{
          consumer_display_name: consumerName
        }]
      }),
    });
    console.log(workItem)
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    setWorkItem(data); 
    setItemCreated(true);
    console.log("work item created");
    // optionally, handle success (e.g., show a confirmation message)
  } catch (error) {
    console.error('Error submitting data:', error);
  }
};

  useEffect(() => {
    const load = async () => {
      try {
        await configureSdk();

        const ctx = await zoomSdk.callZoomApi("getEngagementContext");
        const status = await zoomSdk.callZoomApi("getEngagementStatus");
        console.log('CONSUMER', status)
        setEngagementId(ctx.engagementContext.engagementId);
        setEngagementContext(ctx.engagementContext.queueName);
        setConsumerNumber(status.engagementStatus.consumers[0].consumerNumber);
        setConsumerEmail('rehema.armorer@test.zoom.us');
        setConsumerName(status.engagementStatus.consumers[0].consumerDisplayName);


      } catch (error) {
        console.error("Error getting engagement: ", error);
      }
    };
    load();
  }, [configureSdk]);

  useEffect(() => {
    const handleEngagementContextChange = (event) => {
      try {
        setEngagementId(event.engagementContext.engagementId);
        setEngagementContext(event.engagementContext.queueName);
      } catch (e) {
        console.error("Error handling engagement context change:", e);
      }
    };

    const handleEngagementStatusChange = (event) => {
      try {
        setEngagementStatus(event.engagementStatus.state);

        if (event.engagementStatus.state === "end" && engagementId) {
          setFormData({
            text: "",
            date: "",
            contactMethod: "",
            interests: [],
            range: 50,
          });
        }
      } catch (e) {
        console.error("Error handling engagement status change:", e);
      }
    };

    zoomSdk.addEventListener(
      "onEngagementStatusChange",
      handleEngagementStatusChange
    );
    zoomSdk.addEventListener(
      "onEngagementContextChange",
      handleEngagementContextChange
    );

    return () => {
      zoomSdk.removeEventListener(
        "onEngagementStatusChange",
        handleEngagementStatusChange
      );
      zoomSdk.removeEventListener(
        "onEngagementContextChange",
        handleEngagementContextChange
      );
    };
  }, [engagementId]);

  return (
    // return statement condtionally renders a form to be filled and a success form based on the state that manages the success of the fetch call. readOnly signifies pre-populated data
  <div>
    { !itemCreated ? (
      <>
      <div className="creationForm">
        <h1>Create your Work Item</h1>
        <h3>Use this form to start an engagement in the work item channel. Fill out details for the next agent to use within the escalation. Details from your engagement are pre-poulated.</h3>

        <form className="input-types" onSubmit={handleSubmit}>
          <label><strong>Engagement ID</strong></label>
          <input type="text" value={engagementId} readOnly />

          <label><strong>Customer Number</strong></label>
          <input type="text" value={consumerNumber} readOnly />

          <label><strong>Customer Name</strong></label>
          <input type="text" value={consumerName} readOnly />

          <label><strong>Customer Email</strong></label>
          <input type="text" value={consumerEmail} readOnly />

          <label><strong>Queue Name</strong></label>
          <input type="text" value={engagementContext} readOnly />

          <br />
          <label><strong>Work Item Name:</strong></label>
          <textarea
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            style={{ height: "50px" }}
          />
          <label><strong>Order Number(Optional):</strong></label>
          <textarea
            value={formData.orderNumber}
            onChange={(e) => handleChange("orderNumber", e.target.value)}
            style={{ height: "50px" }}
          />
          <label><strong>Engagement Notes/Work Item Description</strong></label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            style={{ height: "200px" }}
          />

          <label><strong>Item Due By:</strong></label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => handleChange("date", e.target.value)}
          />
          <label><strong>Item Priority:</strong></label>
          <select
            value={formData.priority}
            onChange={(e) => handleChange("priority", e.target.value)}
          >
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>

          <label><strong>Consumer's Preffered Contact Method:</strong></label>
          <div className="input-pair">
            <input
              type="radio"
              id="email"
              name="contact"
              value="email"
              checked={formData.contactMethod === "email"}
              onChange={(e) => handleChange("contactMethod", e.target.value)}
            />
            <label htmlFor="email">Email</label>
          </div>
          <div className="input-pair">
            <input
              type="radio"
              id="phone"
              name="contact"
              value="phone"
              checked={formData.contactMethod === "phone"}
              onChange={(e) => handleChange("contactMethod", e.target.value)}
            />
            <label htmlFor="phone">Phone</label>
          </div>

          <button type="submit" className="submit">Create Work-Item</button>
        </form>
        </div>
      </>
    ) : (
      <div className="work-item-container">
        <h2>Your work item has been created! See details below</h2>
        <ul>
          <li><strong>Work Item Name:</strong> {workItem.work_item_variables?.work_item_name || formData.name}</li>
          <li><strong>Customer Name:</strong> {consumerName}</li>
          <li><strong>Work Item Description:</strong> {workItem.work_item_variables?.work_item_desc || formData.description}</li>
          <li><strong>Flow Entry ID:</strong> {workItem.flow?.flow_entry_id || "KbeXyIUvTne4rjyhz6ITrg"}</li>
          <li><strong>Engagement ID:</strong> {engagementId}</li>
          <li><strong>Priority:</strong> {workItem.work_item_variables?.work_item_priority || formData.priority}</li>
          <li><strong>Due Date:</strong> {formData.date}</li>

        </ul>
      </div>
    )}
  </div>
);
}

export default Engagement;
