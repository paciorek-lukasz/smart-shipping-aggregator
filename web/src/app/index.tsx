import {createRoot} from "react-dom/client";
import {Sidebar} from "../sidebar/sidebar";
import {MainContent} from "../main-content/mainContent";

function Main() {
    return (
        <>
            <Sidebar/>
            <MainContent/>
        </>
    )
}

const root = createRoot(document.getElementById("root") ?? document.body);
root.render(<Main />);