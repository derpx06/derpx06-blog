import Link from "next/link";
import { StatusScreen } from "@/components/site/StatusScreen";

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="That page isn’t in the notebook."
      body="The link might be old, or the piece was renamed. Search with ⌘K, or pick up from one of the places below."
      actions={<Link href="/blog" className="btnAccent btnLg">Read the writing</Link>}
    />
  );
}
