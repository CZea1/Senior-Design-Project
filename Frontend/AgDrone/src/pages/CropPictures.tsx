import Carousel from "../fancy_animations/carousel";

export function CropPictures() {
  return (
    <>
    <h1>Crop Pictures Page</h1>

    <div style={{ height: '600px', position: 'relative' }}>
      <Carousel
        baseWidth={900}
        autoplay={false}
        autoplayDelay={0}
        pauseOnHover={true}
        loop={false}
        round={false}
      />
    </div>

    </>
  );
}