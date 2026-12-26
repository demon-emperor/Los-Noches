/* ============================================================
   js/data-simulators.js — Simulator + safety data: phishing scenarios, scam scenarios, assessment, daily challenges, checklist, emergency guides.
   Plain JavaScript, no build step. Load order is set in index.html.
   ============================================================ */
"use strict";
/* Phishing simulator scenarios */
var PHISHING = [
["beginner","SMS","eSewa Prize Center","+977 98XXXXXXXX","Congratulations! Your number won Rs 50,000 in eSewa lucky draw. Claim now: esewa-prize-claim.xyz — expires in 1 hour!",true,"Prize you never entered, fake .xyz domain, 1-hour pressure.","Delete it. Check offers only inside the official eSewa app."],
["beginner","App notification","Your Bank (official app)","Inside banking app","Rs 2,500 debited from account ending 4821 via ATM, Baneshwor. If this was not you, call the number on your card.",false,"Informational only, no link, no request, directs you to card number.","No action needed if you recognise it; otherwise call the number on your card."],
["beginner","Phone call","Bank Officer — Support","Unknown number","“Sir, your account will be blocked today. I sent an OTP — read it to me so I can verify and unblock it.”",true,"Authority + panic + OTP request. No officer ever asks for OTP.","Hang up. Call your bank on the official number yourself."],
["beginner","SMS","Parcel Delivery NP","Unknown number","Your parcel is held at customs. Pay Rs 350 release fee: np-parcel-pay.top/track for delivery tomorrow.",true,"Random sender, fake tracking domain, small fee to harvest card details.","Check orders only in the app/site you bought from."],
["intermediate","In-app message","Khalti","Inside Khalti app","Your Khalti PIN was changed successfully. If you did not do this, open Khalti app → Help or call official support.",false,"Inside official app, no link, directs back into app.","If you did not change it, act immediately via official support."],
["intermediate","Chat","Roblox Rewards","Game chat","FREE 10,000 Robux! Login at roblox.com.gt/rewards with username and password to receive instantly!!",true,"roblox.com.gt is not roblox.com; free currency steals accounts.","Never log in through chat links; use roblox.com directly."],
["intermediate","Email","HR — Remote Jobs","jobs@quick-hire-now.xyz","Selected for online data-entry, Rs 60,000/month. Pay Rs 2,000 registration fee via wallet to confirm your seat.",true,"Pay-to-work, unrealistic salary, throwaway domain.","Real employers pay you. Delete and report as spam."],
["intermediate","Email","School Office","office@school.edu.np","Reminder: parent-teacher meeting Saturday 10 AM, main hall. Please bring the report card. — Administration",false,"Real school domain, expected event, asks for nothing sensitive.","Attend as planned; no links or payments involved."],
["advanced","Messenger","Facebook Security","Unknown page","Your page violates policy and will be deleted in 24 hours. Verify ownership: meta-verify-page.help/login",true,"Meta does not warn via random chats with look-alike domains; deletion deadline pressure.","Check page status inside Facebook Settings only."],
["advanced","WhatsApp","Friend (new number)","+977 97XXXXXXXX","Hi it's me, lost my phone. Stuck, need Rs 15,000 urgently to this wallet. Don't call, just send fast.",true,"New number, urgency, and blocking the one check that exposes it: calling.","Call your friend's known number before sending anything."],
["advanced","Email","College IT Desk","it-support@college-verify.xyz","Dear student, your portal access expires today. Re-verify your login to keep your course enrolment: college-verify.xyz/login",true,"Personalised and flawless (AI-written), but domain is not your college's and it demands credentials via link.","Open the real college portal yourself; report to IT desk."],
["advanced","Voice note","“Son” (cloned voice)","Unknown number","“Mummy, accident bhayo, Rs 50,000 pathaidinu na, kasailai nabhannu, phone banda huncha.” (Send money, tell nobody.)",true,"Voice can be cloned; secrecy + urgency + unknown number are the tells.","Hang up, call your son's known number, use family code word."]
];

/* Scam simulator: [title, story, choices[[text, safe?, feedback]...]] */
var SCAM_SCENARIOS = [
["The Too-Cheap Phone","An Instagram shop offers the latest phone at 70% off. Full eSewa prepayment required; page created last week, comments disabled.",
 [["Pay quickly before stock ends",false,"The page vanishes after payment — impossible price plus prepayment is the fake-shop pattern."],
  ["Ask for cash on delivery and check page history",true,"Safe choice. Legitimate sellers accept scrutiny; scammers insist on blind prepayment."],
  ["Send citizenship photo to build trust",false,"Documents enable identity theft and do nothing to verify the seller."]]],
["Scan to Receive","A caller says your Rs 5,000 refund is ready: scan the QR he sends and enter your wallet PIN to receive it.",
 [["Scan and enter PIN",false,"QR + PIN always sends money out. You just paid the scammer Rs 5,000."],
  ["Refuse — receiving money needs no scan or PIN",true,"Exactly right. Refunds arrive in your account with no action from you."],
  ["Share OTP instead so he can process it",false,"OTP lets him empty the wallet himself. Never share it."]]],
["The Investment Group","A Telegram group shows daily profit screenshots. Your Rs 10,000 “grew” to Rs 18,000, but withdrawal needs a Rs 3,000 unlock fee.",
 [["Pay the unlock fee",false,"Fees multiply, withdrawals never come, group disappears. Classic Ponzi mechanics."],
  ["Stop, preserve records, report to Cyber Bureau",true,"Correct. Guaranteed growth plus withdrawal fees equals investment fraud."],
  ["Recruit friends to recover your money",false,"Recruiting makes you part of the fraud and harms people who trust you."]]],
["Fake Support Call","“Meta support” messages that your page will be deleted in 24 hours unless you verify via their link and share the code sent to you.",
 [["Open link and share code",false,"The code hands them your account; the link harvests your password."],
  ["Check page status inside Facebook Settings yourself",true,"Safe. Platforms communicate inside their own settings, not random chats."],
  ["Pay a small verification fee",false,"Platforms never charge verification fees through chat links."]]],
["The Prize Winner","You won a motorcycle in a draw you never entered. Pay Rs 2,500 delivery charge by wallet today to claim it.",
 [["Pay delivery charge",false,"Pay-to-receive is a scam. There is no motorcycle."],
  ["Ask which official page announced it, verify independently",true,"Verification collapses prize scams — there is never an official announcement."],
  ["Send ID copies to claim faster",false,"ID copies enable identity theft on top of the fee scam."]]],
["Impersonated Friend","A new WhatsApp number with your friend's photo begs Rs 15,000 urgently and says not to call.",
 [["Send money — photo looks real",false,"Photos are copied in seconds. The “don't call” instruction blocked verification."],
  ["Call your friend's known number first",true,"One call exposes the impersonation. Always verify on a known channel."],
  ["Send half now, half later",false,"Half a scam loss is still a loss; verification costs nothing."]]],
["Payment Screenshot","A customer shows a perfect wallet-payment screenshot for goods worth Rs 12,000, but your app shows no transaction. He says “network delay”.",
 [["Release goods, trust screenshot",false,"Edited screenshots are pictures, not payments. Goods and money both gone."],
  ["Wait until it appears in your own app history",true,"Your app history is the only proof. Real payments appear there."],
  ["Accept his citizenship photo as guarantee",false,"A photo copy does not pay you and may itself be stolen."]]],
["Celebrity Giveaway","A video of a famous actor promises to double any crypto sent to an address in the description, “only today”.",
 [["Send a small test amount",false,"Deepfake giveaway scams keep every amount, small or large."],
  ["Check the actor's official account — likely a deepfake",true,"Source verification defeats deepfakes. Official accounts never run doubling schemes."],
  ["Share it so friends benefit too",false,"Sharing spreads the fraud to people who trust you."]]]
];

/* Assessment: categories with 2 questions each; options scored 2/1/0 */
var ASSESSMENT = [
["Password Habits","How do you handle passwords across accounts?",["Unique long passwords, stored in a manager",2],["A few variations I rotate",1],["Same password almost everywhere",0]],
["Password Habits","Your most important password (email/banking) is…",["Long passphrase, 12+ characters",2],["8–11 characters with symbols",1],["Name, birthday or under 8 characters",0]],
["Privacy Awareness","Your social media profiles are…",["Private, phone/location hidden",2],["Mostly private, some public posts",1],["Public with personal details visible",0]],
["Privacy Awareness","Before posting photos/locations you…",["Check consent and delay location posts",2],["Sometimes think about it",1],["Post live with locations freely",0]],
["Account Security","Two-factor authentication is enabled on…",["Email, banking, wallets and social media",2],["One or two important accounts",1],["None — password only",0]],
["Account Security","If a caller asked for your OTP, you would…",["Hang up — nobody legitimate asks",2],["Ask who they are first",1],["Share it if they sound official",0]],
["Browsing Habits","Before logging in through a message link, you…",["Ignore link, open official app/site myself",2],["Check the domain carefully first",1],["Tap and log in if it looks right",0]],
["Browsing Habits","On public Wi-Fi, banking is done…",["Only on mobile data",2],["On Wi-Fi but HTTPS sites only",1],["On any open network",0]],
["Downloading Habits","Apps are installed from…",["Official stores only",2],["Mostly stores, rare APKs from friends",1],["Wherever free premium versions appear",0]],
["Downloading Habits","Phone and app updates are…",["Automatic, installed promptly",2],["Manual, every few months",1],["Ignored — updates are annoying",0]],
["Social Media Practices","A new account befriends you and quickly asks personal things/money. You…",["Verify via known channels or block/report",2],["Chat cautiously for a while",1],["Trust if photos look real",0]],
["Social Media Practices","Shocking forwarded news gets…",["Verified with reputable sources before sharing",2],["Shared if many people already shared it",1],["Forwarded immediately to warn everyone",0]],
["Financial Safety","An unknown seller wants full prepayment for a bargain. You…",["Insist on cash on delivery or walk away",2],["Pay half as compromise",1],["Pay fast before stock ends",0]],
["Financial Safety","“Scan QR and enter PIN to receive refund” — you…",["Refuse: receiving needs no scan/PIN",2],["Ask them to explain first",1],["Scan — refund sounds official",0]]
];
var ASSESSMENT_ADVICE = {
 "Password Habits":["Adopt a password manager and unique passphrases, starting with email and banking.","passwords-0"],
 "Privacy Awareness":["Lock profiles to private, hide phone/location, and review privacy settings monthly.","privacy-2"],
 "Account Security":["Enable 2FA everywhere important and memorise the OTP rule: nobody legitimate asks.","passwords-2"],
 "Browsing Habits":["Navigate to official apps yourself and keep banking on mobile data.","browsing-0"],
 "Downloading Habits":["Official stores only, permissions reviewed, auto-updates on.","browsing-2"],
 "Social Media Practices":["Verify new contacts and forwarded claims before trusting or sharing.","social-1"],
 "Financial Safety":["Cash on delivery for new sellers; QR + PIN always means paying.","finance-2"]
};

/* Daily challenges pool: [question, options(|), answer, explanation] */
var DAILY_POOL = [
["A message offers free game currency for your login on a look-alike site. Safest action?","Log in quickly|Ignore — free currency offers steal accounts|Share with friends first|Use a fake password",1,"Look-alike login pages harvest real credentials."],
["Which is the strongest password?","Kathmandu2024|qwerty123|tiger-river-lantern-9!|9841xxxxxx",2,"Long passphrases beat names, dates and numbers."],
["A QR code promises a refund if you scan and enter PIN. Truth?","Refunds need PIN|QR + PIN always pays money out|Safe if amount is small|Banks require scanning",1,"Receiving money never requires scanning or PIN."],
["Unexpected “Approve login?” prompt appears. You…","Approve it|Deny and check account security|Share OTP|Ignore for a week",1,"Someone may already have your password."],
["Best proof a customer paid you?","Their screenshot|Transaction in your own app history|Their word|SMS from unknown number",1,"Screenshots can be edited; your history cannot."],
["Celebrity video doubles crypto sent today only. Likely…","Real giveaway|Deepfake scam|Bank promotion|Fan event",1,"Verify on the celebrity's official account."],
["Family emergency money call from unknown number, secrecy demanded. First step?","Send money|Call their known number / use code word|Send half|Ask for bank details",1,"Voice can be cloned; callbacks expose scams."],
["Where should apps be installed from?","Chat APK links|Official app stores|Free premium sites|QR posters",1,"Official stores scan and can remove bad apps."],
["A job asks registration fee before starting. This is…","Normal|A scam — employers pay you|Safe if salary high|Fine by wallet",1,"Pay-to-work is fraud."],
["Your email password is reused on a shopping site that leaks. Risk?","None|Attackers try it on your email automatically|Only spam|Shopping discount",1,"Credential stuffing exploits reuse at scale."],
["Public Wi-Fi banking safest alternative?","Any open network|Mobile data|Café password Wi-Fi|Stranger hotspot",1,"Your own connection avoids fake hotspots."],
["Fake profile using your photo asks friends for money. Priority?","Delete your account|Report, warn friends, save URL/screenshots|Pay them|Argue publicly",1,"Evidence plus warning stops victims."],
["Guaranteed investment returns with withdrawal fees signal…","Smart scheme|Ponzi/investment fraud|Bank product|Government plan",1,"Guaranteed high returns are a fraud hallmark."],
["Before forwarding shocking news you should…","Forward fast|Verify with reputable sources|Add dramatic caption|Trust forward count",1,"Emotion is engineered to bypass checking."]
];

/* Checklist (preserved from original site, now saved locally) */
var CHECKLIST = [
["2FA on my email","Email is the master key — it resets everything else."],
["2FA on banking & wallets","Bank app, eSewa, Khalti — turn on every extra lock offered."],
["Unique password for email & banking","Not shared with any other site or app."],
["Password manager installed","Or your phone's built-in keychain, actually in use."],
["Phone lock + auto-lock on","PIN / fingerprint / face, locking within a minute."],
["Phone & apps auto-update","Security fixes arrive without you thinking about it."],
["I know the OTP rule","Nobody legitimate ever asks for OTP, PIN or password."],
["Social media set to private","Posts, phone number and location visible to friends only."],
["Important files backed up","Photos and documents copied to cloud or a drive."],
["Home Wi-Fi password changed","Not the default printed password, WPA2 or WPA3."],
["Recovery options checked","Recovery email/phone on main accounts are current and mine."],
["Family knows the scam signs","Parents/kids can spot fake prize, OTP and fake-link tricks."],
["Family emergency code word agreed","Defeats voice-clone and impersonation emergencies."],
["Transaction alerts enabled","Bank and wallet alerts spot unauthorised payments in minutes."]
];

/* Emergency guides */
var EMERGENCY = [
["I received a suspicious message","Do not tap links, call numbers in the message, or reply with information. Screenshot it with the sender details, then verify through the official app or a number you already trust. Delete and block after reporting spam in the app if available."],
["My account was compromised","From a clean device: change the email password first, then banking/wallets, then social media. Log out all sessions, remove unknown devices/apps, enable 2FA, and check recovery email/phone are still yours. Warn contacts if impersonation is possible."],
["I was scammed and sent money","Call your bank/wallet support immediately — minutes matter for freezing or reversing. Save transaction IDs, chats, numbers and profile URLs. Then file a complaint with the Nepal Police Cyber Bureau or nearest police office with that evidence."],
["I shared personal information or documents","Alert your bank, watch accounts and statements closely, and change passwords for anything the information could unlock. If ID documents were shared, report misuse risk to the Cyber Bureau and monitor for unknown accounts or loans."],
["I am facing cyberbullying or blackmail","Do not pay blackmailers and do not delete evidence. Screenshot with URLs and timestamps, block, report in-app, and tell a trusted adult. For threats or image-based abuse, file a Cyber Bureau complaint — platforms also have priority removal for intimate images."],
["I see fraudulent activity using my identity","Report the fake profile/content in the app, warn your contacts through your real accounts, preserve URLs and screenshots, and submit the Cyber Bureau's fake/hacked ID complaint form. Alert your bank if financial impersonation is involved."],
["I downloaded suspicious software","Disconnect from the internet, uninstall the app, and run your device's built-in security scan. Change important passwords from a different clean device, review app permissions, and watch bank/wallet activity for unauthorised transactions."]
];

var FAQS = [
["Is CyberShield a real security company?","No. CyberShield is an educational cybersecurity awareness platform. It teaches concepts and safe habits through lessons and fictional simulations; it does not monitor your devices or accounts."],
["Are the messages and scenarios real?","No — every message, person, shop and scenario is fictional and created for training. Never enter real passwords, OTPs or banking details into any training tool, including ours."],
["Does the password checker send my password anywhere?","No. It runs entirely in your browser; nothing is transmitted or stored. Even so, test a pattern similar to your password rather than your exact banking password — that is a good habit on every website."],
["Where is my progress saved? Do I need an account?","There is no online account and no password. Your name, XP, lessons, quiz history and badges are saved only in this browser on this device (localStorage). Clearing browser data or using another device starts fresh. You can reset everything from the Dashboard."],
["How do I report cybercrime in Nepal?","Use the Nepal Police Cyber Bureau's official reporting page (cyberbureau.nepalpolice.gov.np/report-cyber-crime) to download the right complaint form, attach ID copy, screenshots and URLs, then submit at your nearest police office, at the Cyber Bureau in Bhotahity, Kathmandu, or by email to cyberbureau@nepalpolice.gov.np if you cannot attend. For stolen money, contact your bank/wallet first — speed matters."],
["What should I do first if I think I was hacked?","Change your email password from a clean device, log out all sessions, enable 2FA, then secure banking/wallets and social accounts. See the emergency guides in Digital Safety for the full sequence."],
["Is the safety assessment a real security audit?","No. It is an educational self-check of habits. It cannot see your devices or accounts, and its score is guidance for learning — not a guarantee of safety."],
["Can schools or families use CyberShield?","Yes. Lessons use simple English with Nepal-relevant examples, and the simulators and quizzes work well for classroom or family practice. Progress is per-device, so each learner can use their own phone or browser profile."]
];
