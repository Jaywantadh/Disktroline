/**
 * DISKTROLINE BETA INVITE SENDER
 * ==============================
 * 
 * Automation script to blast the premium invite email to your tester list.
 * 
 * PREREQUISITES:
 * 1. Install nodemailer: `npm install nodemailer`
 * 2. Update SMTP_CONFIG with your email provider details.
 * 3. Add email addresses to the TESTERS array.
 * 
 * USAGE:
 * node marketing/send_invites.js
 */

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// --- 🔧 CONFIGURATION (EDIT THIS) ---
const SMTP_CONFIG = {
    // Example for Gmail (use App Password):
    service: 'gmail',
    auth: {
        user: 'your-email@gmail.com',
        pass: 'your-app-password'
    }
    // Or for custom SMTP:
    // host: 'smtp.example.com',
    // port: 587,
    // secure: false,
    // auth: { ... }
};

const TESTERS = [
    'tester1@example.com',
    'tester2@example.com',
    // Add more emails here
];

const SUBJECT_LINE = "You're Invited: Experience the Future of Transfer";
// ------------------------------------

async function sendInvites() {
    try {
        console.log("🎨 Reading email template...");
        const templatePath = path.join(__dirname, 'email_invite.html');
        if (!fs.existsSync(templatePath)) {
            throw new Error("Template file 'email_invite.html' not found in marketing/ directory.");
        }
        const htmlContent = fs.readFileSync(templatePath, 'utf8');

        console.log("🔌 Connecting to mail server...");
        const transporter = nodemailer.createTransport(SMTP_CONFIG);

        // Verify connection
        await transporter.verify();
        console.log("✅ Server is ready to take our messages");

        console.log(`🚀 Sending invites to ${TESTERS.length} testers...`);

        // Send emails
        for (const email of TESTERS) {
            try {
                const info = await transporter.sendMail({
                    from: '"Disktroline Team" <no-reply@disktroline.com>', // Update this sender name/email
                    to: email,
                    subject: SUBJECT_LINE,
                    html: htmlContent,
                });
                console.log(`[OK] Sent to ${email} (ID: ${info.messageId})`);
            } catch (err) {
                console.error(`[FAIL] Could not send to ${email}:`, err.message);
            }
            // Small delay to treat the server nicely
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        console.log("\n✨ All done! Happy testing.");

    } catch (error) {
        console.error("\n❌ Fatal Error:", error.message);
        console.log("Tip: Did you run 'npm install nodemailer'?");
    }
}

sendInvites();
