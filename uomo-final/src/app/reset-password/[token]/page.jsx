import { ResetPasswordForm } from "@/component/auth/PasswordForms";

export const metadata = {
  title: "Choose a New Password | Uomo",
  robots: { index: false },
  // The address contains the reset token, so never send it as a referrer
  referrer: "no-referrer",
};

const Page = async ({ params }) => {
  const { token } = await params;
  return <ResetPasswordForm token={token} />;
};

export default Page;
