# AI LOG - Sprint 3
NOTE: I used AI to understand how to make the system but didnt copy and paste all of it, i used my general knowledge as well

## AI Tool used
1. Claude

## Date
1. November 29th, 2026


## Purpose
1. Needed the use of Claude to assist with the 2fa system

## Prompts Used

Me: 
https://github.com/Amraniw/SOEN_341_GroupF

here is a repo 

i want you to assit me with making a 2fa login system


Claude: I've unpacked your repo and read the auth code. I'm now finding where the 2FA settings card should go on the profile page, then I'll write the files.

Everything passes and the result is unchanged (252 pass, same 17 failures that also occur on main). Now I'm packaging only the files I changed or added.

I've added authenticator-app 2FA to your project, written against the real code on the 2fa branch. The 2fa-changes.zip contains the 7 files I changed and 4 new ones, in the same folder layout as your repo.

To apply it, unzip over your project folder, accept the overwrites, and check the changes in GitHub Desktop. Then commit to 2fa. No new packages or npm install are needed, and the database adds its two new columns automatically on the next start.

How it works

Turning it on: the account page (job seekers) and the recruiter account page now have a "Two-factor authentication" card. The user adds a setup key to Google Authenticator, Microsoft Authenticator or Authy, types the 6-digit code it shows, and 2FA turns on. Setup alone doesn't change login until that code is confirmed.
Signing in: after the correct password, the login page asks for the code. Until then there is no signed-in session, so the password alone gets nobody in. The password step is only valid for 5 minutes, and 5 wrong codes lock it for 15 minutes.
Turning it off: needs the password and a current code.
Accounts without 2FA: login works exactly as before.

Testing

New tests: I added 11 tests in test/two-factor.test.js, and all pass. They cover setup, login with the correct and wrong code, the lockout, turning it off, and a standard test vector for the code generator.
Existing suite: 17 of your existing tests fail, but they fail the same way on main.
Why testing was limited: the node_modules in your ZIP was built for another operating system, so I tested with a temporary stand-in for sqlite3 that isn't in your project. Please run npm test on your own machine to confirm.
Not tested in a browser: I couldn't try the login page, setup card or code step in a real browser, so click through the full flow once.