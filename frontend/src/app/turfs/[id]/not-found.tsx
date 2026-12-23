import NotFoundState from "@/components/ui/NotFoundState";

// getTurfById returned null (wrong id or a deleted turf) -> notFound()
export default function TurfNotFound() {
  return (
    <NotFoundState title="Turf not found" text="It may have been removed by its owner." action={{ label: "Browse turfs", href: "/turfs" }} />
  );
}
