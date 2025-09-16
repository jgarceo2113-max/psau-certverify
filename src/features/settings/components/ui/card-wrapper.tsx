import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SettingsMeta } from '../../constants';

interface CardWrapperProps {
  settings: keyof typeof SettingsMeta;
  children: React.ReactNode;
  className?: string;
}

const CardWrapper = (props: CardWrapperProps) => {
  const { settings, children, className } = props;
  const meta = SettingsMeta[settings];

  return (
    <Card>
      <CardHeader>
        <div className='flex items-center gap-3'>
          <meta.icon className='size-4' />
          <CardTitle>{meta.title}</CardTitle>
        </div>
        <CardDescription>{meta.description}</CardDescription>
      </CardHeader>
      <CardContent className={className}>{children}</CardContent>
    </Card>
  );
};

export { CardWrapper };
