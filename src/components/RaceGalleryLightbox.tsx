'use client';

import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

interface RaceGalleryLightboxProps {
    index: number;
    open: boolean;
    close: () => void;
    slides: { src: string; alt: string }[];
}

export default function RaceGalleryLightbox({ index, open, close, slides }: RaceGalleryLightboxProps) {
    return (
        <Lightbox
            index={index}
            open={open}
            close={close}
            slides={slides}
            plugins={[Thumbnails, Zoom]}
            carousel={{ finite: slides.length <= 1 }}
            thumbnails={{ position: 'bottom', width: 120, height: 80, gap: 16 }}
        />
    );
}
