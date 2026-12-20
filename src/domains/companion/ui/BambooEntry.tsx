// The Bamboo chip with its own ledger sheet: the chip owns its sheet, so the open state lives only where a balance exists.
import React, { useState } from 'react';
import { BambooChip } from './BambooChip';
import { LedgerSheet } from './LedgerSheet';

export function BambooEntry({ bamboo }: { bamboo: number }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <>
      <BambooChip bamboo={bamboo} onPress={() => setOpen(true)} />
      <LedgerSheet visible={open} bamboo={bamboo} onClose={() => setOpen(false)} />
    </>
  );
}
