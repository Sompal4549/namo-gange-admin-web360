import { redirect } from "next/navigation";

export default function Page() {
  redirect("/media-feed?status=published");
}
