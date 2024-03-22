// RouteDetailView.jsx
import { useParams } from "react-router-dom";

const RouteDetailView = () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { arrivalId } = useParams(); // Access route parameters

  // Fetch details based on arrivalId or pass it to a fetching function

  return (
    <div>
      <h1>Route Details</h1>
      {/* Render your detailed view content here based on arrivalId */}
    </div>
  );
};

export default RouteDetailView;
