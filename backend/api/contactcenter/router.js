// router created to make a request to an admin-level CC endpoint. Router uses middleware to generate access and refresh token for OAuth. Controller is used to execute the call 

const { Router } = require('express')
const router = Router()
const controller = require('./controller')
const { ensureZoomToken } = require('./middleware')

router.post('/fetch-data', ensureZoomToken, controller.createEngagement)

module.exports = router