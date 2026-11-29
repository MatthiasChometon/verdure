export type AuthTokenType = 'email_verification' | 'password_reset';

export type EmailName =
  'verification' | 'passwordReset' | 'passwordResetGoogle';
export type EmailProps = { name: string; url: string };
export type RenderedEmail = { subject: string; html: string; text: string };
export type RenderFn = (
  name: EmailName,
  props: EmailProps,
  locale: string,
) => Promise<RenderedEmail>;

export type Recipient = {
  id: string;
  email: string;
  name: string;
  locale: string;
};
