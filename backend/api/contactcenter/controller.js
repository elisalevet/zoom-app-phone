const axios = require('axios');

const createEngagement = async (req, res) => {
  try {
    const token = req.zoomAccessToken;
    const { work_item_variables, flow, channels, consumers } = req.body;
    console.log('req body', work_item_variables, flow.flow_entry_id, channels, consumers)

    // Forward the request body from frontend to Zoom API
    const response = await axios({
        url: 'https://api.zoom.us/v2/contact_center/engagement',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer `
        },
        data: {
    work_item_variables: {
     work_item_name: work_item_variables.work_item_name,
     work_item_desc: work_item_variables.work_item_desc,
     work_item_type: "ticket", 
     work_item_due_date: work_item_variables.work_item_due_date

    },
    flow: {
      flow_entry_id: flow.flow_entry_id
    },
    channels: [{
      channel: "work_item",
      channel_source: "API"
    }]
  }

    })
    res.json(response.data); // send Zoom response back to frontend
  } catch (err) {
    console.error('Error creating Zoom engagement:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to create Zoom engagement' });
  }
}

const createDisposition = async(req, res) => {
try {    const token = req.zoomAccessToken;
    const response = await axios({
        url: "https://api.zoom.us/v2/contact_center/dispositions", 
        method: 'POST', 
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`      
        }, 
        data: {
            disposition_name: req.body.disposition_name
        }
    })
    res.json(response.data);}
catch(err) {
    console.error('Error creating Zoom disposition:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to create Zoom disposition' });
}

}

module.exports = {
  createEngagement, createDisposition
};