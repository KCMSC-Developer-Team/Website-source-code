import { adminPageMetadata } from "@/lib/seo";
import { EventForm } from "../EventForm";
import { createEventAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";
export const metadata = adminPageMetadata("New Event | KCMSC Admin", "Create an event.");

export default function NewEventPage(){
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="New event" back={{ href: "/admin/events", label: "All events" }} description="Fill in English and Bangla, add dates and photos, then publish." />
      <EventForm action={createEventAction} />
    </div>
  );
}
