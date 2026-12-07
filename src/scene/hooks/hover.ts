import { useUI } from '@/store/ui';

/**
 * Scene hover affordance: sets the custom cursor verb (body[data-scene-hover]) and the floating
 * action label rendered by the hero (store.sceneLabel).
 */
export function setHover(verb: string, label: string) {
  document.body.dataset.sceneHover = verb;
  if (useUI.getState().sceneLabel !== label) useUI.setState({ sceneLabel: label });
}

export function clearHover() {
  delete document.body.dataset.sceneHover;
  if (useUI.getState().sceneLabel !== null) useUI.setState({ sceneLabel: null });
}
