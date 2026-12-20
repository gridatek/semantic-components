import type { ScStyle } from '@semantic-components/styles';
import { accordion } from './accordion';
import { alert } from './alert';
import { alertDialog } from './alert-dialog';
import { attachment } from './attachment';
import { avatarGroupCount } from './avatar';
import { backdrop } from './backdrop';
import { badge } from './badge';
import { breadcrumb } from './breadcrumb';
import { bubble } from './bubble';
import { button } from './button';
import { calendar } from './calendar';
import { card } from './card';
import { carousel } from './carousel';
import { chart } from './chart';
import { checkbox } from './checkbox';
import { codeBlock } from './code-block';
import { colorPicker } from './color-picker';
import { combobox } from './combobox';
import { command } from './command';
import { compare } from './compare';
import { contextMenu } from './context-menu';
import { controlGroup, controlGroupText } from './control-group';
import { dialog } from './dialog';
import { drawer } from './drawer';
import { empty } from './empty';
import { field } from './field';
import { fileInput } from './file-input';
import { frame, frameSm, frameXs } from './frame';
import { input } from './input';
import {
  inputGroup,
  inputGroupAddon,
  inputGroupButton,
  inputGroupText,
} from './input-group';
import { item } from './item';
import { kbd } from './kbd';
import { label } from './label';
import { link } from './link';
import { listbox } from './listbox';
import { marker } from './marker';
import { mediaPlayer } from './media-player';
import { menu } from './menu';
import { menubar } from './menubar';
import { message } from './message';
import { messageScrollerContent } from './message-scroller';
import { nativeSelect } from './native-select';
import { navigationMenu } from './navigation-menu';
import { otpInput } from './otp-input';
import { pagination } from './pagination';
import { popover } from './popover';
import { previewCard } from './preview-card';
import { progress } from './progress';
import { questionnaire } from './questionnaire';
import { radioGroup } from './radio-group';
import { resizable } from './resizable';
import { scheduler } from './scheduler';
import { scrollArea } from './scroll-area';
import { segmentedControl } from './segmented-control';
import { segmentedInput } from './segmented-input';
import { select } from './select';
import { sheet } from './sheet';
import { sidebar } from './sidebar';
import { skeleton } from './skeleton';
import { slider } from './slider';
import { sortable } from './sortable';
import { switchStyles } from './switch';
import { table } from './table';
/** The nova style: `provideSemanticComponents({ preset: { style: nova } })`. */
import { tabs } from './tabs';
import { textarea } from './textarea';
import { timeClock } from './time-clock';
import { timePicker } from './time-picker';
import { timeline } from './timeline';
import { toast } from './toast';
import { toggle } from './toggle';
import { toggleGroup } from './toggle-group';
import { tooltip } from './tooltip';
import { trace } from './trace';
import { tree } from './tree';
import { waterfall } from './waterfall';

export const customStyle: ScStyle = {
  accordion,
  alert,
  alertDialog,
  attachment,
  bubble,
  avatarGroupCount,
  backdrop,
  badge,
  breadcrumb,
  button,
  calendar,
  card,
  carousel,
  chart,
  checkbox,
  codeBlock,
  colorPicker,
  combobox,
  command,
  frame,
  frameSm,
  frameXs,
  controlGroup,
  controlGroupText,
  dialog,
  drawer,
  empty,
  field,
  contextMenu,
  input,
  marker,
  inputGroup,
  inputGroupAddon,
  inputGroupButton,
  inputGroupText,
  item,
  kbd,
  link,
  label,
  menu,
  menubar,
  message,
  messageScrollerContent,
  nativeSelect,
  navigationMenu,
  otpInput,
  pagination,
  passwordStrength: [
    'bg-muted',
    'bg-destructive',
    'bg-warning',
    'bg-warning',
    'bg-success',
  ],
  popover,
  previewCard,
  progress,
  questionnaire,
  radioGroup,
  resizable,
  scrollArea,
  select,
  segmentedInput,
  sheet,
  sidebar,
  skeleton,
  slider,
  switch: switchStyles,
  table,
  tabs,
  textarea,
  timeClock,
  fileInput,
  mediaPlayer,
  compare,
  scheduler,
  tree,
  sortable,
  listbox,
  segmentedControl,
  waterfall,
  timePicker,
  timeline,
  toast,
  toggle,
  toggleGroup,
  tooltip,
  trace,
};
