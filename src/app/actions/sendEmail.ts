"use server";
import { Resend } from "resend";

// You will get this API key from resend.com (it takes 2 minutes to sign up)
const resend = new Resend("re_ZLWLQ3Zc_CHV92epqYnpoN51qywK2yAiq");

export async function sendSignal(formData: {
  name: string;
  email: string;
  vision: string;
}) {
  try {
    const { name, email, vision } = formData;

    await resend.emails.send({
      from: "Aetheria Studio <onboarding@resend.dev>",
      to: "un6902090@gmail.com",
      subject: `New Signal from ${name}`,
      html: `
        <div style="font-family: sans-serif; background: #050508; color: #fff; padding: 40px; border-radius: 10px;">
          <h2 style="color: #00d2ff;">New Project Alignment</h2>
          <p><strong>Explorer:</strong> ${name}</p>
          <p><strong>Return Signal:</strong> ${email}</p>
          <hr style="border: 0; border-top: 1px solid #222; margin: 20px 0;" />
          <p style="line-height: 1.6;">${vision}</p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
}
