const axios = require('axios');

// current functin uses hard-coded token for sake of demo. Code needs improvements to sucessfully differentiate between access token and refresh token call.
let accessToken = null;
let refreshToken = null;
let tokenExpiresAt = null;

const ensureZoomToken = async (req, res, next) => {
  try {
    const now = Date.now();

    // If token exists and not expired, just use it
    if (accessToken && tokenExpiresAt && now < tokenExpiresAt) {
      console.log('using old')
      req.zoomAccessToken = accessToken;
      return next();
    }

    // If refreshToken exists, use it to get a new access token
    let response;
    if (refreshToken) {
      console.log('using refresh')
      response = await axios.post(
        'https://zoom.us/oauth/token',
        null,
        {
          params: {
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
          },
          headers: {
            'Authorization': 'Basic ' // base64 client_id:client_secret
          }
        }
      );
    } else {
      console.log('using access')
      // First time: use authorization code to get tokens
      response = await axios.post(
        'https://zoom.us/oauth/token',
        null,
        {
          params: {
            grant_type: 'authorization_code',
            code: "RQd2QMj13fP8jaFj9FIQ8e8FLSh7omj5A",
            redirect_uri: "https://google.com/auth",
          },
          headers: {
            'Authorization': 'Basic Y1BnOGVwajBUcW1ueWw3SDNRMGlDUTo5akdIZGRtWjRobVd5WDlPRzZkN3REWGRnUmVEZHE2Tw=='
          }
        }
      );
    }

    // Save tokens and expiration
    accessToken = response.data.access_token;
    refreshToken = response.data.refresh_token;
    tokenExpiresAt = now + (response.data.expires_in - 60) * 1000; // refresh 1 min early

    console.log('Obtained new Zoom token:', accessToken);

    req.zoomAccessToken = accessToken;
    next();
  } catch (err) {
    console.error('Error obtaining Zoom token:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to obtain Zoom token' });
  }
};

module.exports = {
  ensureZoomToken
};