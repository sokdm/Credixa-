const nodemailer = require('nodemailer');

const smtpPort = Number(process.env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: smtpPort === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const getSenderAddress = () => {
  if (!process.env.SMTP_FROM) {
    throw new Error('SMTP_FROM is missing from environment variables');
  }

  return process.env.SMTP_FROM;
};

const emailStyles = `
  body {
    margin: 0;
    padding: 0;
    background: #f1f5fb;
    font-family: Arial, Helvetica, sans-serif;
    color: #183153;
  }

  .wrapper {
    width: 100%;
    background: #f1f5fb;
    padding: 30px 10px;
  }

  .container {
    max-width: 560px;
    width: 100%;
    margin: auto;
    background: #ffffff;
    border: 1px solid #dce6f2;
    border-radius: 14px;
    overflow: hidden;
  }

  .topbar {
    background: #123b70;
    color: #ffffff;
    padding: 13px;
    text-align: center;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 3px;
  }

  .header {
    background: #ffffff;
    padding: 35px 24px;
    text-align: center;
    border-bottom: 1px solid #e5edf7;
  }

  .brand {
    color: #2563eb;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 4px;
    margin-bottom: 22px;
  }

  .header h1 {
    color: #123b70;
    font-size: 25px;
    margin: 0 0 12px;
  }

  .header p {
    color: #64748b;
    font-size: 14px;
    line-height: 1.7;
    margin: 0;
  }

  .content {
    padding: 28px 24px;
  }

  .amount-card {
    background: #123b70;
    border-radius: 13px;
    padding: 30px 20px;
    text-align: center;
    color: #ffffff;
    margin-bottom: 22px;
  }

  .amount-label {
    color: #bfdbfe;
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 2px;
  }

  .amount {
    font-size: 38px;
    font-weight: 800;
    margin: 14px 0;
    color: #ffffff;
  }

  .converted {
    color: #dbeafe;
    font-size: 16px;
    font-weight: bold;
  }

  .reference {
    background: #f8fbff;
    border: 1px dashed #cbd8e8;
    border-radius: 10px;
    text-align: center;
    padding: 17px;
    margin-bottom: 22px;
  }

  .reference-label {
    color: #64748b;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 2px;
  }

  .reference-value {
    color: #123b70;
    font-family: monospace;
    font-size: 13px;
    margin-top: 8px;
  }

  .details {
    background: #ffffff;
    border: 1px solid #dce6f2;
    border-radius: 12px;
    padding: 8px 18px;
    margin-bottom: 22px;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 13px 0;
    border-bottom: 1px solid #edf2f8;
    font-size: 13px;
  }

  .detail-row:last-child {
    border-bottom: none;
  }

  .detail-label {
    color: #64748b;
  }

  .detail-value {
    color: #183153;
    font-weight: 600;
    text-align: right;
  }

  .status {
    display: inline-block;
    padding: 7px 16px;
    border-radius: 30px;
    background: #eff6ff;
    color: #1d4ed8;
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  .note {
    background: #f3f7fd;
    border-left: 3px solid #2563eb;
    padding: 16px;
    border-radius: 5px;
    color: #475569;
    font-size: 13px;
    line-height: 1.7;
    margin-bottom: 22px;
  }

  .support {
    background: #f8fbff;
    border: 1px solid #dce6f2;
    border-radius: 12px;
    padding: 22px;
    text-align: center;
  }

  .support h3 {
    color: #123b70;
    font-size: 15px;
  }

  .support p {
    color: #64748b;
    font-size: 13px;
    line-height: 1.7;
  }

  .button {
    display: inline-block;
    background: #2563eb;
    color: #ffffff !important;
    text-decoration: none;
    padding: 12px 25px;
    border-radius: 25px;
    font-size: 13px;
    font-weight: bold;
  }

  .security {
    background: #f8fbff;
    border: 1px solid #dce6f2;
    border-radius: 10px;
    padding: 17px;
    color: #64748b;
    font-size: 12px;
    line-height: 1.8;
    margin-top: 22px;
  }

  .footer {
    background: #f1f5fb;
    border-top: 1px solid #dce6f2;
    padding: 28px 20px;
    text-align: center;
  }

  .footer-brand {
    color: #2563eb;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 3px;
  }

  .footer p {
    color: #64748b;
    font-size: 11px;
    line-height: 1.7;
  }

  @media screen and (max-width: 600px) {
    .content {
      padding: 20px 15px;
    }

    .amount {
      font-size: 30px;
    }
  }
`;

const generateTransferEmail = (data) => {
  const {
    senderName,
    senderAccount,
    recipientName,
    recipientAccount,
    recipientBank,
    amountUSD,
    amountConverted,
    currencyCode,
    currencyFlag,
    exchangeRate,
    transactionId,
    date,
    narration,
    status = 'Completed'
  } = data;

  const maskedSender = senderAccount
    ? '****' + senderAccount.slice(-4)
    : '****';

  const maskedRecipient = recipientAccount
    ? '****' + recipientAccount.slice(-4)
    : '****';

  const statusColor =
    status.toLowerCase() === 'completed'
      ? '#059669'
      : status.toLowerCase() === 'pending'
      ? '#d97706'
      : '#2563eb';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Transaction Notification - Credixa</title>
<style>${emailStyles}</style>
</head>

<body>
<div class="wrapper">
<div class="container">

  <div class="topbar">
    SECURE TRANSACTION NOTIFICATION
  </div>

  <div class="header">
    <div class="brand">CREDIXA BANKING</div>
    <h1>Transaction Notification</h1>
    <p>
      Transaction information from Credixa Banking.
    </p>
  </div>

  <div class="content">

    <div class="amount-card">
      <div class="amount-label">TRANSACTION AMOUNT</div>

      <div class="amount">$${amountUSD}</div>

      <div class="converted">
        ${amountConverted} ${currencyFlag}
      </div>

      <p style="color:#bfdbfe;font-size:12px;margin-top:15px;">
        1 USD = ${exchangeRate} ${currencyCode}
      </p>

      <div class="status"
        style="background:#ffffff;color:${statusColor};">
        ${status}
      </div>
    </div>

    <div class="reference">
      <div class="reference-label">
        TRANSACTION REFERENCE
      </div>

      <div class="reference-value">
        ${transactionId}
      </div>
    </div>

    <div class="details">

      ${[
        ['Sender', senderName],
        ['Sender Account', maskedSender],
        ['Recipient Account', maskedRecipient],
        ['Bank', recipientBank],
        ['Account Name', recipientName],
        ['Currency', `${currencyFlag} ${currencyCode}`],
        ['Date & Time', date],
        ['Status', status]
      ].map(([label, value]) => `
        <div class="detail-row">
          <span class="detail-label">${label}</span>
          <span class="detail-value">${value || 'N/A'}</span>
        </div>
      `).join('')}

    </div>

    ${narration ? `
      <div class="note">
        <strong style="color:#123b70;">
          Sender's Note:
        </strong>
        ${narration}
      </div>
    ` : ''}

    <div class="note">
      <strong style="color:#123b70;">
        Processing Information
      </strong>
      <p>
        Transfer processing times may vary depending on
        the payment provider and receiving bank.
      </p>
    </div>

    <div class="support">
      <h3>Need Assistance?</h3>

      <p>
        If you have questions about this transaction,
        our support team is available to assist you.
      </p>

      <a class="button"
        href="mailto:credixasupport@gmail.com?subject=Transaction%20Inquiry%20-%20${transactionId}">
        Contact Support
      </a>
    </div>

    <div class="security">
      <strong style="color:#123b70;">
        Security Notice:
      </strong>
      Never share your PIN, password, or OTP with anyone.
      Credixa Banking will never ask for these details
      through email or phone.
    </div>

  </div>

  <div class="footer">
    <div class="footer-brand">CREDIXA BANKING</div>

    <p>Secure. Fast. Reliable.</p>

    <p>
      This is an automated notification from Credixa Banking.
    </p>

    <p>
      &copy; 2026 Credixa Banking. All rights reserved.
    </p>

    <p>
      <a href="mailto:credixasupport@gmail.com"
        style="color:#2563eb;text-decoration:none;">
        Contact Support
      </a>
    </p>
  </div>

</div>
</div>
</body>
</html>
`;
};

const generateOTPEmail = (data) => {
  const {
    userName,
    otpCode,
    otpType,
    expiryMinutes
  } = data;

  const typeLabel =
    otpType === 'password'
      ? 'Password Reset'
      : 'PIN Reset';

  const typeDesc =
    otpType === 'password'
      ? 'reset your account password'
      : 'reset your transaction PIN';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Security Verification - Credixa</title>
<style>${emailStyles}</style>
</head>

<body>
<div class="wrapper">
<div class="container">

  <div class="topbar">
    SECURITY VERIFICATION
  </div>

  <div class="header">
    <div class="brand">CREDIXA BANKING</div>

    <h1>${typeLabel}</h1>

    <p>
      Hello ${userName}, use the verification code below
      to ${typeDesc}.
    </p>
  </div>

  <div class="content">

    <div class="amount-card">
      <div class="amount-label">
        YOUR VERIFICATION CODE
      </div>

      <div class="amount"
        style="letter-spacing:10px;">
        ${otpCode}
      </div>

      <div class="converted">
        Expires in ${expiryMinutes} minutes
      </div>
    </div>

    <div class="details">

      <div class="detail-row">
        <span class="detail-label">Request Type</span>
        <span class="detail-value">${typeLabel}</span>
      </div>

      <div class="detail-row">
        <span class="detail-label">Requested At</span>
        <span class="detail-value">
          ${new Date().toLocaleString('en-US')}
        </span>
      </div>

      <div class="detail-row">
        <span class="detail-label">Status</span>
        <span class="detail-value">Pending Verification</span>
      </div>

    </div>

    <div class="note">
      <strong style="color:#123b70;">
        Security Warning:
      </strong>
      If you did not request this code, do not use or
      share it. Contact our support team if you are
      concerned about your account security.
    </div>

    <div class="support">
      <h3>Need Help?</h3>

      <p>
        If you are experiencing issues with your
        verification code, contact our support team.
      </p>

      <a class="button"
        href="mailto:credixasupport@gmail.com?subject=Security%20Alert%20Assistance">
        Contact Support
      </a>
    </div>

  </div>

  <div class="footer">
    <div class="footer-brand">CREDIXA BANKING</div>

    <p>Secure. Fast. Reliable.</p>

    <p>
      This is an automated security notification.
    </p>

    <p>
      &copy; 2026 Credixa Banking. All rights reserved.
    </p>
  </div>

</div>
</div>
</body>
</html>
`;
};

const sendTransferEmail = async (recipientEmail, transferData) => {
  try {
    if (!recipientEmail) {
      console.log('[EMAIL] No recipient email provided, skipping email');
      return { success: false, skipped: true };
    }

    const htmlContent = generateTransferEmail(transferData);

    await transporter.sendMail({
      to: recipientEmail,
      from: getSenderAddress(),
      subject: `Transaction notification — $${transferData.amountUSD} — Credixa Banking`,
      html: htmlContent
    });

    console.log('[EMAIL] Transfer email sent to:', recipientEmail);

    return { success: true };

  } catch (error) {
    console.error(
      '[EMAIL] Failed to send transfer email:',
      error.message
    );

    return { success: false, error: error.message };
  }
};

const sendOTPEmail = async (recipientEmail, otpData) => {
  try {
    if (!recipientEmail) {
      console.log('[EMAIL] No OTP recipient email provided, skipping email');
      return { success: false, skipped: true };
    }

    const htmlContent = generateOTPEmail(otpData);

    await transporter.sendMail({
      to: recipientEmail,
      from: getSenderAddress(),
      subject: `${
        otpData.otpType === 'password'
          ? 'Password Reset'
          : 'PIN Reset'
      } — Credixa Verification Code`,
      html: htmlContent
    });

    console.log('[EMAIL] OTP email sent to:', recipientEmail);

    return { success: true };

  } catch (error) {
    console.error(
      '[EMAIL] Failed to send OTP email:',
      error.message
    );

    return { success: false, error: error.message };
  }
};

module.exports = {
  sendTransferEmail,
  sendOTPEmail,
  generateTransferEmail
};
