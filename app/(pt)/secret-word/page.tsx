import { SecretWordBody } from "@/components/pages/secret-word";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("secretWord", "pt");

export default function SecretWordPage() {
  return <SecretWordBody language="pt" />;
}
