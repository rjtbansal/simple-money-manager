import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { categoryId, cleanCategory } from '../../utils/categoryNames';
import styles from './ExpenseCategoryField.module.scss';

interface ExpenseCategoryFieldProps {
  row: number;
  value: string;
  categories: string[];
  onChange: (value: string) => void;
  onCommit: (value: string) => void;
}

export function ExpenseCategoryField({ row, value, categories, onChange, onCommit }: ExpenseCategoryFieldProps) {
  const id = useId();
  const listId = `${id}-categories`;
  const input = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState<'all' | 'filtered' | null>(null);
  const [active, setActive] = useState(-1);
  const query = categoryId(value);
  const matches = menu === 'filtered' ? categories.filter(name => categoryId(name).includes(query)) : categories;
  const choices = matches.map(name => ({ name, label: name }));
  if (menu === 'filtered' && query && !matches.some(name => categoryId(name) === query)) {
    const name = cleanCategory(value);
    choices.push({ name, label: `Add “${name}”` });
  }
  const listOpen = menu !== null && choices.length > 0;
  const activeId = listOpen && choices[active] ? `${listId}-${active}` : undefined;

  useLayoutEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  function showMenu(mode: typeof menu) {
    setMenu(mode);
    setActive(-1);
  }

  function commit(name: string) {
    showMenu(null);
    onCommit(name);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setMenu(menu ?? 'all');
      const forward = event.key === 'ArrowDown';
      if (choices.length) {
        setActive(index => {
          if (index < 0) return forward ? 0 : choices.length - 1;
          return Math.max(0, Math.min(index + (forward ? 1 : -1), choices.length - 1));
        });
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commit(listOpen ? choices[active]?.name ?? value : value);
    } else if (event.key === 'Escape') {
      showMenu(null);
    }
  }

  return (
    <div>
      <label className={styles.label} htmlFor={id}>Expense category</label>
      <div className={styles.field}>
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          aria-label={`Expense category ${row}`}
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls={listOpen ? listId : undefined}
          aria-activedescendant={activeId}
          autoComplete="off"
          placeholder="Category"
          value={value}
          onFocus={() => showMenu('all')}
          onBlur={() => commit(value)}
          onChange={event => {
            onChange(event.currentTarget.value);
            showMenu('filtered');
          }}
          onKeyDown={handleKey}
        />
        <button
          type="button"
          className={styles.toggle}
          tabIndex={-1}
          aria-label={`Toggle expense categories for row ${row}`}
          aria-expanded={menu !== null}
          aria-controls={listOpen ? listId : undefined}
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            input.current?.focus();
            showMenu(menu === null ? 'all' : null);
          }}
        />
        {listOpen ? (
          <ul className={styles.menu} id={listId} role="listbox" aria-label="Expense categories">
            {choices.map(({ name, label }, index) => (
              <li
                className={styles.option}
                id={`${listId}-${index}`}
                key={name}
                role="option"
                aria-selected={index === active}
                onMouseDown={event => event.preventDefault()}
                onClick={() => commit(name)}
              >
                {label}
              </li>
            ))}
          </ul>
        ) : menu !== null && (
          <p className={`${styles.menu} ${styles.hint}`} role="status">Type a category to add it.</p>
        )}
      </div>
    </div>
  );
}
