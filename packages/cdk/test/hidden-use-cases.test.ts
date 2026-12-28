import * as cdk from 'aws-cdk-lib';
import { getParams } from '../parameter';

describe('hidden use cases', () => {
  test.each(['', 'dev'])(
    'environment "%s" hides image and video generation only',
    (env) => {
      const params = getParams(new cdk.App({ context: { env } }));
      expect(params.hiddenUseCases).toEqual({ image: true, video: true });
    }
  );
});
