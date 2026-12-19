import { StatusPage } from "@/components/features/StatusPage";
import { useParams } from "react-router-dom";

export function StatusRoute() {
  const { statusToken } = useParams<{ statusToken: string }>();
  if (!statusToken) {
    return (
      <div className="p-8 text-center text-muted-foreground">Invalid link</div>
    );
  }
  return <StatusPage statusToken={statusToken} />;
}
