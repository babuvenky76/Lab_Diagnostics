Security remediation for Multer CVEs

What I changed
- Removed the `multer` dependency from `backend/package.json` because it was not used in the codebase and scanner flagged vulnerabilities (CVE-2025-47935, CVE-2025-47944).

Why
- Multer versions < patched releases are vulnerable to memory exhaustion/DoS when parsing large multipart requests. If your project relies on file uploads, you must harden upload handling (size limits, file count limits, disk storage limits) or upgrade to a maintained, patched multer release.

Recommended next steps (run locally)
1. If you do need multipart uploads:
   - Re-add `multer` at a patched version (check the npm advisory / upstream project for the fixed version). Example: `npm install multer@latest --save` after confirming the patched release for these CVEs.
   - Use strict limits when configuring multer, e.g.:
     const upload = multer({
       storage: multer.diskStorage({ destination: '/tmp/uploads' }),
       limits: { fileSize: 5 * 1024 * 1024, files: 5 },
       fileFilter: (req, file, cb) => { /* validate mimetype */ }
     });
   - Prefer streaming processing and disk storage over in-memory buffering for large files.
2. Regenerate the lockfile to remove the vulnerable package:
   - From `backend/` run:
     npm install
   - Commit the updated `package-lock.json`.
3. Run your dependency scanner again (Snyk, npm audit, GitHub Dependabot) to confirm the CVEs are resolved.

If you want, I can:
- Reintroduce `multer` at a safe version and add hardened upload middleware on any routes that need it.
- Or convert upload endpoints to accept pre-signed URLs / direct storage uploads (S3/GCS) to avoid routing file bodies through this server.

Notes
- I purposely removed the dependency only from `package.json` (not the lockfile) since regenerating `package-lock.json` requires installing locally; please run `npm install` in `backend/` to update the lockfile and fully remove vulnerable versions from `node_modules`.
- If you prefer, I can open a PR that upgrades multer to a specific fixed version and add the recommended `limits` configuration to any upload routes.
