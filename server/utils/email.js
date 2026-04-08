const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create reusable transporter object using the default SMTP transport
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        auth: {
            user: process.env.SMTP_EMAIL || 'YOUR_EMAIL@gmail.com', 
            pass: process.env.SMTP_PASSWORD || 'YOUR_APP_PASSWORD' // Use app password for Gmail
        }
    });

    const message = {
        from: `${process.env.FROM_NAME || 'MUFC Support'} <${process.env.FROM_EMAIL || 'noreply@mufc.com'}>`,
        to: options.email,
        subject: options.subject,
        html: options.html || `<p>${options.message}</p>`
    };

    const info = await transporter.sendMail(message);
    console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
