const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create reusable transporter object using the default SMTP transport
    const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // Port 587 uses STARTTLS
        requireTLS: true,
        auth: {
            user: (process.env.SMTP_EMAIL || '').trim(), 
            pass: (process.env.SMTP_PASSWORD || '').trim()
        }
    });

    const message = {
        from: `MUFC OFFICIAL <${process.env.SMTP_EMAIL}>`,
        to: options.email,
        subject: options.subject,
        html: options.html || `<p>${options.message}</p>`
    };

    try {
        const info = await transporter.sendMail(message);
        console.log('✅ Email Sent Successfully: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('❌ EMAIL_SYSTEM_ERROR:', error.message);
        throw error;
    }
};

module.exports = sendEmail;
