import { describe, expect, it } from 'vitest';

import { getDecodedText } from '@/domains/books/libraries/shared/utils/getDecodedText';

describe('getDecodedText', () => {
  it.each([
    ['&amp;', 'JavaScript &amp; jQuery', 'JavaScript & jQuery'],
    ['&lt;와 &gt;', '&lt;어둠의 저편&gt; 이후', '<어둠의 저편> 이후'],
    ['끝에서 잘린 &lt', '하루키의 &lt', '하루키의 <'],
    ['엔티티가 없는 글자', '상실의 시대', '상실의 시대'],
    ['엔티티가 아닌 &', 'R&D 전략', 'R&D 전략'],
    ['줄바꿈', '첫 줄\n둘째 줄\n\n넷째 줄', '첫 줄\n둘째 줄\n\n넷째 줄'],
    ['두 번 바뀐 엔티티', '&amp;lt;', '&lt;'],
    ['엔티티로 적힌 태그', '&lt;b&gt;굵게&lt;/b&gt;', '<b>굵게</b>'],
    ['빈 글자', '', ''],
  ])('%s: 엔티티를 한 번만 풉니다', (_, text, decodedText) => {
    expect(getDecodedText({ text })).toBe(decodedText);
  });

  it.each([
    ['영문자가 이어지는 <와 >', '<Harry Potter> 이후'],
    ['닫히지 않은 <', 'x<y 이후의 글'],
    ['여닫는 태그 모양', '<b>굵게</b> 글'],
    ['줄바꿈 태그 모양', '첫 줄<br>둘째 줄'],
  ])('%s: 받은 글자 그대로 남깁니다', (_, text) => {
    expect(getDecodedText({ text })).toBe(text);
  });
});
