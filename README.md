# मानव सेवा आश्रम ट्रस्ट

Run with Node.js 18 or newer:

```sh
ADMIN_PASSWORD='choose-a-strong-password' npm start
```

Open http://localhost:3000. The gallery admin is at `/admin`. Set `ADMIN_PASSWORD` in the hosting environment before using the admin panel. Uploaded photos are compressed in the browser and stored in `data/uploads`; use persistent storage for this directory in production and back it up. Sessions are kept in memory and expire after eight hours or a server restart. Run behind HTTPS in production. Donation payment details and trustee/donor names should only be added after they have been verified by the trust.
