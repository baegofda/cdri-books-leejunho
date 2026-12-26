import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Select from '@/components/common/Select/Select';

const OPTIONS = [
  { value: 'title', label: '제목' },
  { value: 'person', label: '저자명' },
  { value: 'publisher', label: '출판사' },
];

const onDocumentKeyDown = vi.fn();

const DetailTargetSelect = () => {
  const [value, setValue] = useState('title');

  return (
    <>
      <Select aria-label='검색 조건' value={value} onChange={setValue}>
        <Select.Trigger
          label={OPTIONS.find((option) => option.value === value)?.label ?? ''}
        />
        <Select.List>
          {OPTIONS.map((option) => {
            return (
              <Select.Option
                key={option.value}
                label={option.label}
                value={option.value}
              />
            );
          })}
        </Select.List>
      </Select>
      <button type='button'>다음</button>
    </>
  );
};

const renderSelect = async () => {
  const user = userEvent.setup();
  render(<DetailTargetSelect />);
  await user.tab();

  return { user, select: screen.getByRole('combobox', { name: '검색 조건' }) };
};

const expectActive = (name: string) => {
  const option = screen.getByRole('option', { name });

  expect(option).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('combobox')).toHaveAttribute(
    'aria-activedescendant',
    option.id,
  );
};

const expectClosed = () => {
  const select = screen.getByRole('combobox');

  expect(select).toHaveAttribute('aria-expanded', 'false');
  expect(select).not.toHaveAttribute('aria-activedescendant');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
};

describe('Select', () => {
  afterEach(() => {
    document.removeEventListener('keydown', onDocumentKeyDown);
    onDocumentKeyDown.mockClear();
  });

  it('고른 값을 뺀 선택지를 순서대로 보여 준다', async () => {
    const { user, select } = await renderSelect();

    await user.click(select);

    expect(select).toHaveAttribute('aria-expanded', 'true');
    expect(select).toHaveAttribute('aria-haspopup', 'listbox');
    expect(select).toHaveAttribute(
      'aria-controls',
      screen.getByRole('listbox').id,
    );
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual(['저자명', '출판사']);
  });

  it.each([
    ['{Enter}', '저자명'],
    [' ', '저자명'],
    ['{ArrowDown}', '저자명'],
    ['{ArrowUp}', '출판사'],
  ])('닫혀 있을 때 "%s"로 열고 %s를 가리킨다', async (key, name) => {
    const { user, select } = await renderSelect();

    await user.keyboard(key);

    expect(select).toHaveAttribute('aria-expanded', 'true');
    expect(select).toHaveFocus();
    expectActive(name);
  });

  it.each(['{Enter}', ' '])(
    '열려 있을 때 "%s"로 가리킨 값을 고르고 닫는다',
    async (key) => {
      const { user, select } = await renderSelect();

      await user.keyboard('{ArrowUp}');
      await user.keyboard(key);

      expect(select).toHaveTextContent('출판사');
      expect(select).toHaveFocus();
      expectClosed();
    },
  );

  it('화살표와 Home, End로 가리키는 선택지를 옮긴다', async () => {
    const { user } = await renderSelect();

    await user.keyboard('{ArrowDown}{ArrowDown}');
    expectActive('출판사');
    await user.keyboard('{ArrowDown}');
    expectActive('출판사');
    await user.keyboard('{ArrowUp}');
    expectActive('저자명');
    await user.keyboard('{ArrowUp}');
    expectActive('저자명');
    await user.keyboard('{End}');
    expectActive('출판사');
    await user.keyboard('{Home}');
    expectActive('저자명');
  });

  it.each(['{Home}', '{End}'])('닫혀 있을 때 %s는 동작이 없다', async (key) => {
    const { user } = await renderSelect();

    await user.keyboard(key);

    expectClosed();
  });

  it('열려 있을 때 Escape는 목록만 닫고 바깥에 전달하지 않는다', async () => {
    const { user, select } = await renderSelect();
    await user.keyboard('{ArrowDown}');
    document.addEventListener('keydown', onDocumentKeyDown);

    await user.keyboard('{Escape}');

    expectClosed();
    expect(select).toHaveTextContent('제목');
    expect(onDocumentKeyDown).not.toHaveBeenCalled();
  });

  it('닫혀 있을 때 Escape는 막지 않는다', async () => {
    const { user } = await renderSelect();
    document.addEventListener('keydown', onDocumentKeyDown);

    await user.keyboard('{Escape}');

    expect(onDocumentKeyDown).toHaveBeenCalledOnce();
    const [[event]] = onDocumentKeyDown.mock.calls;
    expect(event.defaultPrevented).toBe(false);
  });

  it('Tab은 닫혀 있든 열려 있든 고르지 않고 다음 요소로 간다', async () => {
    const { user, select } = await renderSelect();

    await user.tab();
    expect(screen.getByRole('button', { name: '다음' })).toHaveFocus();

    await user.tab({ shift: true });
    await user.keyboard('{ArrowDown}');
    await user.tab();

    expect(screen.getByRole('button', { name: '다음' })).toHaveFocus();
    expect(select).toHaveTextContent('제목');
    expectClosed();
  });

  it('선택지를 클릭하면 고르고, 목록 밖을 클릭하면 닫는다', async () => {
    const { user, select } = await renderSelect();

    await user.click(select);
    await user.click(screen.getByRole('option', { name: '저자명' }));
    expect(select).toHaveTextContent('저자명');
    expect(select).toHaveFocus();
    expectClosed();

    await user.click(select);
    await user.click(document.body);
    expectClosed();
  });

  it('선택지를 다른 요소로 감싸도 키보드로 고른다', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Select aria-label='검색 조건' value='title' onChange={onChange}>
        <Select.Trigger label='제목' />
        <Select.List>
          {OPTIONS.map((option) => {
            return (
              <div key={option.value}>
                <Select.Option label={option.label} value={option.value} />
              </div>
            );
          })}
        </Select.List>
      </Select>,
    );
    await user.tab();

    await user.keyboard('{ArrowDown}{ArrowDown}');
    expectActive('출판사');
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('publisher');
    expectClosed();
  });

  it('루트 밖에서 부분 컴포넌트를 쓰면 오류를 던진다', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() => render(<Select.Trigger label='제목' />)).toThrow(
      'Select 안에서만',
    );
    consoleError.mockRestore();
  });
});
