export interface Configuration {
  title: string;
  description: string;
  site?: `http://${string}` | `https://${string}` | undefined;
}
