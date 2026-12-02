import { useCallback, useEffect, useState } from "react";

export default function useDimensions() {
    const [dimensions, setDimensions] = useState({
        width: 0,
        height: 0,
    });

    const [node, setNode] = useState(null);

    const containerRef = useCallback((element) => {
        setNode(element);
    }, []);

    useEffect(() => {
        if (!node) return;

        const updateDimensions = () => {
            const rect = node.getBoundingClientRect();

            const next = {
                width: Math.floor(rect.width),
                height: Math.floor(rect.height),
            };

            setDimensions((previous) => {
                if (
                    previous.width === next.width &&
                    previous.height === next.height
                ) {
                    return previous;
                }

                return next;
            });
        };

        updateDimensions();

        const observer = new ResizeObserver(updateDimensions);
        observer.observe(node);

        return () => observer.disconnect();
    }, [node]);

    return {
        ...dimensions,
        containerRef,
    };
}