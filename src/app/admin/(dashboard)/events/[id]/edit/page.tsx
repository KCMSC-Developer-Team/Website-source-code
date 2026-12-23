import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { EventForm } from "../../EventForm";
import { updateEventAction } from "../../actions";
import { PageHeader } from "@/components/admin/ui";
export const metadata = adminPageMetadata("Edit Event | KCMSC Admin", "Edit an event record.");

export default async function EditEventPage({params}:{params: Promise<{id:string}>}){const event=await prisma.event.findUnique({where:{id:(await params).id}});if(!event)notFound();let photoUrls=event.photoUrls;try{photoUrls=JSON.parse(event.photoUrls||"[]").join("\n")}catch{}const action=updateEventAction.bind(null,event.id);
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Edit event" back={{ href: "/admin/events", label: "All events" }} />
      <EventForm action={action} defaults={{...event,photoUrls}} />
    </div>
  );
}
