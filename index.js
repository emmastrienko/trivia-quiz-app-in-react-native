import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that the whole app is Unmounted and reloaded on React Native
// Hot Reloading.
registerRootComponent(App);
