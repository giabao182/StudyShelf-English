const nodemailer = require('nodemailer');

// In-memory log of recent sent emails for development/testing inspection
const recentEmails = [];
const MAX_SAVED_EMAILS = 20;

function recordEmail(emailData) {
    const { otp, resetLink, ...safeData } = emailData;
    recentEmails.unshift({
        ...safeData,
        sentAt: new Date().toISOString()
    });
    if (recentEmails.length > MAX_SAVED_EMAILS) {
        recentEmails.pop();
    }
}

function getTransporter() {
    // 1. Kiểm tra cấu hình Gmail
    if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS
            }
        });
    }

    // 2. Kiểm tra cấu hình SMTP chung
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }

    // 3. Chế độ phát triển nội bộ: Giả lập gửi mail mượt mà không crash
    return {
        sendMail: async (mailOptions) => {
            console.log('\n======================================================');
            console.log('📧 [DEV EMAIL SERVICE] Simulated Email Dispatch');
            console.log('To:     ', mailOptions.to);
            console.log('Subject:', (mailOptions.subject || '').replace(/\b\d{6}\b/g, '******'));
            console.log('Content (dev preview): [Safe sanitized email]');
            console.log('======================================================\n');
            return {
                messageId: `simulated-${Date.now()}@studyshelf.local`,
                response: '250 Simulated OK'
            };
        }
    };
}

/**
 * Gửi email đặt lại mật khẩu kèm mã OTP và link xác nhận
 */
async function sendPasswordResetEmail({ to, username, otp, resetLink }) {
    const transporter = getTransporter();
    const from = process.env.EMAIL_FROM || '"StudyShelf English" <studyshelf.english@gmail.com>';

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
            <h2 style="color: #1a4d2e; margin: 0; font-size: 24px;">StudyShelf English</h2>
            <p style="color: #718096; margin: 4px 0 0; font-size: 14px;">Hệ thống nhà sách tiếng Anh & Lộ trình học tập</p>
        </div>
        <div style="padding: 20px; background-color: #f7fafc; border-radius: 6px; border-left: 4px solid #1a4d2e;">
            <p style="margin-top: 0; font-size: 16px; color: #2d3748;">Xin chào <strong>${username || 'bạn'}</strong>,</p>
            <p style="color: #4a5568; line-height: 1.6;">
                Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản liên kết với địa chỉ email này.
            </p>
            <p style="color: #4a5568; margin-bottom: 8px;">Mã xác thực OTP của bạn là:</p>
            <div style="text-align: center; margin: 18px 0;">
                <span style="display: inline-block; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1a4d2e; background: #e6f4ea; padding: 12px 24px; border-radius: 8px; border: 1px dashed #2d6a4f;">
                    ${otp}
                </span>
            </div>
            <p style="color: #718096; font-size: 13px; text-align: center;">Mã này có hiệu lực trong vòng <strong>15 phút</strong>. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>
            ${resetLink ? `
            <div style="text-align: center; margin-top: 24px;">
                <a href="${resetLink}" style="display: inline-block; background-color: #1a4d2e; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 15px;">
                    Đặt lại mật khẩu trực tiếp
                </a>
            </div>
            ` : ''}
        </div>
        <p style="color: #a0aec0; font-size: 12px; margin-top: 24px; text-align: center; line-height: 1.5;">
            Nếu bạn không yêu cầu đặt lại mật khẩu, xin hãy bỏ qua email này. Tài khoản của bạn vẫn an toàn.<br/>
            StudyShelf English Support Team
        </p>
    </div>
    `;

    const text = `StudyShelf English - Khôi phục mật khẩu\n\nMã OTP xác nhận của bạn là: ${otp}\nHiệu lực trong vòng 15 phút.\nNếu bạn muốn đặt lại trực tiếp qua trình duyệt, truy cập: ${resetLink || ''}\n`;

    const result = await transporter.sendMail({
        from,
        to,
        subject: `[StudyShelf English] Mã xác thực khôi phục mật khẩu: ${otp}`,
        text,
        html
    });

    recordEmail({ to, username, subject: '[StudyShelf English] Mã xác thực khôi phục mật khẩu' });
    return result;
}

/**
 * Gửi email liên hệ hỗ trợ từ khách hàng đến ban quản trị
 */
async function sendSupportEmail({ fromEmail, name, subject, message }) {
    const transporter = getTransporter();
    const to = process.env.SUPPORT_EMAIL || process.env.GMAIL_USER || 'support@studyshelf.edu.vn';
    const emailFrom = process.env.EMAIL_FROM || '"StudyShelf Support" <support@studyshelf.edu.vn>';

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h3 style="color: #1a4d2e;">Yêu cầu hỗ trợ mới từ khách hàng</h3>
        <p><strong>Người gửi:</strong> ${name} &lt;${fromEmail}&gt;</p>
        <p><strong>Chủ đề:</strong> ${subject}</p>
        <div style="background: #f7fafc; padding: 16px; border-radius: 6px; border-left: 4px solid #3182ce;">
            <p style="margin: 0; white-space: pre-wrap;">${message}</p>
        </div>
    </div>
    `;

    const result = await transporter.sendMail({
        from: emailFrom,
        to,
        replyTo: fromEmail,
        subject: `[Hỗ trợ khách hàng] ${subject}`,
        text: `Từ: ${name} (${fromEmail})\n\n${message}`,
        html
    });

    recordEmail({ to, fromEmail, name, subject, message });
    return result;
}

function getRecentEmails() {
    return recentEmails;
}

module.exports = {
    sendPasswordResetEmail,
    sendSupportEmail,
    getRecentEmails
};

