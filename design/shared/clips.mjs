// The sample clips that every design uses. The pictures are drawn, so there are no photo licences.
// Two clips are not 16:9 on purpose: they show what Letterbox and Crop do.
export const FOLDER = '/Users/alex/Movies/harbor-day';
export const CLIPS = [
  { name: 'harbor-dawn.mp4', still: 'harbor', length: '0:42' },
  { name: 'street-cam-02.mov', still: 'street', length: '1:08' },
  { name: 'phone-crossing.mov', still: 'phone', length: '0:19' },
  { name: 'ferry-wide.mp4', still: 'ferry', length: '0:55' },
  { name: 'market-hands.mp4', still: 'market', length: '0:31' },
  { name: 'old-tape-1998.avi', still: 'tape', length: '2:04' },
  { name: 'rooftop-timelapse.mp4', still: 'rooftop', length: '0:24' },
  { name: 'rain-window.webm', still: 'rain', length: '0:37' },
  { name: 'last-train.mkv', still: 'train', length: '0:48' },
];
export const stillOf = (clip) => `/shared/clips/${clip.still}.svg`;
export const pathOf = (clip) => `${FOLDER}/${clip.name}`;
