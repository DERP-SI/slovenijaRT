import { createFileRoute } from "@tanstack/react-router";
import { Page } from "src/components/Page";

export const Route = createFileRoute("/info")({
    component: Info,
});

function Info() {
    return (
        <Page>
            <h3>Info page</h3>
        </Page>
    );
}
