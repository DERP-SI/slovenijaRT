import { useWindowSize } from "@uidotdev/usehooks";
import BottomSheetPadded from "./BottomSheetPadded";
import SideSheet from "./SideSheet";

const AutomaticSheet = ({ children, className }) => {
    const windowSize = useWindowSize();

    if (windowSize.width !== null && windowSize.width > windowSize.height!)
        return (
            <SideSheet className={className}>
                {children}
            </SideSheet>
        );
    else
        return (
            <BottomSheetPadded className={className}>
                {children}
            </BottomSheetPadded>
        )
};

export default AutomaticSheet;
