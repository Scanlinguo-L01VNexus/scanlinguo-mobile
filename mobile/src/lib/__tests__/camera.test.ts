import { choosePictureSize } from '../camera';

describe('choosePictureSize', () => {
  it('picks the largest size not above ~3 MP', () => {
    expect(choosePictureSize(['4032x3024', '1920x1080', '2048x1536', '640x480'])).toBe('2048x1536');
  });
  it('falls back to the smallest size when every size is larger, and ignores junk', () => {
    expect(choosePictureSize(['4000x3000', 'abc', '3264x2448'])).toBe('3264x2448');
    expect(choosePictureSize([])).toBeUndefined();
  });
});
