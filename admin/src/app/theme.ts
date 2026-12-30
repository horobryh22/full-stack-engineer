import type { ThemeConfig } from 'antd';

const sider = '#0B2A24';

export const theme: ThemeConfig = {
  token: {
    fontFamily: "Onest, system-ui, -apple-system, 'Segoe UI', sans-serif",
    colorPrimary: '#0A6E58',
    colorPrimaryBg: '#D5F1E6',
    colorPrimaryText: '#07503F',
    colorBgLayout: '#F4F8F6',
    colorBgContainer: '#FFFFFF',
    colorBgTextHover: '#EFF5F3',
    colorBorderSecondary: '#E4ECE9',
    colorText: '#12231F',
    colorTextSecondary: '#52655F',
    colorTextDisabled: '#64756F',
    colorErrorBg: '#FCE9E4',
    colorError: '#B5391F',
    borderRadiusLG: 14,
  },
  components: {
    Image: { colorBgMask: 'rgba(11, 42, 36, 0.78)' },
    Layout: { siderBg: sider, bodyBg: sider },
    Menu: {
      darkItemBg: sider,
      darkItemSelectedBg: '#1C4A40',
      darkItemDisabledColor: '#9DBDB3',
      itemHeight: 44,
      itemBorderRadius: 12,
      itemMarginInline: 0,
      itemMarginBlock: 6,
      fontSize: 15,
      iconSize: 20,
      collapsedIconSize: 20,
      iconMarginInlineEnd: 12,
    },
  },
};
