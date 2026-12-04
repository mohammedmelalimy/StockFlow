export const sendOTPEmail = async (email, otp) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',

    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [email],
      subject: 'Reset your StockFlow password',

      text: `Your verification code is ${otp}.
This code expires in 5 minutes.
If you did not request a password reset,
you can safely ignore this email.`,

      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>

<body style="margin:0; padding:0; background:#eeeeee; font-family:Arial,sans-serif;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center" style="padding:32px 12px;">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
          style="max-width:520px; background:#ffffff; border-radius:16px; overflow:hidden;">

          <!-- Brand Header -->
          <tr>
            <td align="center" style="background:#0a0a0a; padding:28px;">
              <h1 style="margin:0; color:#ffffff; font-size:28px; font-weight:800;">
                StockFlow
              </h1>
            </td>
          </tr>

          <!-- Email Content -->
          <tr>
            <td style="padding:36px 28px;">

              <h2 style="margin:0 0 16px; color:#111111; font-size:24px; text-align:center;">
                Reset your password
              </h2>

              <p style="color:#666666; font-size:15px; line-height:1.7; text-align:center;">
                We received a request to reset your StockFlow
                account password. Use the verification code
                below to continue.
              </p>

              <!-- OTP Container -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0"
                style="margin:28px 0; background:#f5f5f5; border:1px solid #e5e5e5; border-radius:12px;">

                <tr>
                  <td align="center" style="padding:28px 16px;">

                    <p style="margin:0; color:#777777; font-size:11px; letter-spacing:2px;">
                      YOUR VERIFICATION CODE
                    </p>

                    <p style="margin:18px 0; color:#111111; font-size:36px; font-weight:800; letter-spacing:6px;">
                      ${otp}
                    </p>

                    <p style="margin:0; color:#777777; font-size:12px;">
                      Expires in 5 minutes
                    </p>

                  </td>
                </tr>

              </table>

              <!-- Security Notice -->
              <p style="color:#666666; font-size:14px; line-height:1.7;">
                If you didn't request a password reset,
                you can safely ignore this email.
                Your password will remain unchanged.
              </p>

              <p style="margin-top:28px; color:#111111; font-size:14px; line-height:1.7;">
                Best regards,<br>
                <strong>The StockFlow Team</strong>
              </p>

              <!-- Footer -->
              <div style="margin-top:28px; padding-top:20px; border-top:1px solid #eeeeee; text-align:center;">

                <p style="color:#999999; font-size:12px;">
                  This is an automated email. Please do not reply.
                </p>

                <p style="color:#999999; font-size:12px;">
                  &copy; ${new Date().getFullYear()} StockFlow.
                  All rights reserved.
                </p>

              </div>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
        `
    }),

    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error('Failed to send OTP email');
  }
};
