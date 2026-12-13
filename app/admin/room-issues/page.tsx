import { RoomIssuesView } from "@/components/resources/issues/RoomIssuesView";

export const metadata = {
  title: "Room Issues & Maintenance | Meeting Management System",
  description: "Triage and resolve conference room hardware, AV, and facility maintenance tickets.",
};

export default function AdminRoomIssuesPage() {
  return <RoomIssuesView />;
}
