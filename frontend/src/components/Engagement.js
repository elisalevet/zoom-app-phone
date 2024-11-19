import { React, useState, useEffect } from 'react';

function Engagement() {
  const [contact, setContact] = useState("")
  const [contactsList, setContactsList] = useState([])

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && contact.trim()) {
      setContactsList((prevState) => [...prevState, e.target.value])
      setContact("")
    }
  }

  useEffect(() => {
    const handleEngagementContextChange = async (event) => {
      try {
        console.log('Engagement context changed:', event)
      } catch (error) {
        console.error('Error handling engagement context change:', error)
      }
    }
    zoomSdk.addEventListener('onEngagementContextChange', handleEngagementContextChange)

    return () => {
      zoomSdk.removeEventListener('onEngagementContextChange', handleEngagementContextChange)
    }
  }, [])

  return (
      <div>
        <input type="text" value={contact} onKeyDown={handleKeyDown} onChange={(e) => setContact(e.target.value)}></input>
        {contactsList.map((contact, index) => (
          <span key={index} style={{ display: 'block', margin: '5px 0' }}>
            {contact}
          </span>
        ))}
      </div>
  )
}

export default Engagement
