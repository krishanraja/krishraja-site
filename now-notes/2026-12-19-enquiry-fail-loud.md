Status: /api/enquiry now answers 503 and logs which forward variable is missing when ENQUIRY_FORWARD_URL or ENQUIRY_FORWARD_BEARER is unset on the production deployment, instead of a silent 204 that would zero the enquiry count unseen; previews and local builds keep the 204.
Next: After merge, read the Vercel function logs for "enquiry not recorded" once to confirm production still forwards (a real row answers x-enquiry-recorded: yes).
North Star check (2026-12-19): holds.
