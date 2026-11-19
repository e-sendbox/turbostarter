import { Button, Card } from '@repo/ui';

import './App.css';

export default function App() {
  return (
    <main className="page">
      <header className="hero">
        <p className="hero__eyebrow">turbo-starter</p>
        <h1 className="hero__title">Каркас готов</h1>
        <p className="hero__text">Приложение, UI-кит и Storybook живут в одном репозитории.</p>
        <div className="hero__actions">
          <Button>Начать</Button>
          <Button variant="secondary">Документация</Button>
        </div>
      </header>

      <Card
        title="Что дальше"
        footer={
          <Button variant="ghost" size="sm">
            Открыть Storybook
          </Button>
        }
      >
        <p>Замените этот экран своим. Компоненты и токены уже подключены.</p>
      </Card>
    </main>
  );
}
