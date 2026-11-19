import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './button';
import { Card } from './card';

const meta = {
  title: 'UI/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    title: 'Карточка',
    children: 'Текст карточки',
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

export const WithFooter: Story = {
  args: {
    footer: <Button size="sm">Действие</Button>,
  },
};
