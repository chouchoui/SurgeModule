const url = $request.url;
if (!$response) $done({});
if (!$response.body) $done({});
let body = $response.body;
let obj = JSON.parse(body);
if (url.includes("/2/statuses/container_detail?")) {
  const item = [
    "bubble_guide_data", // 评论区弹窗
    "button_extra_info", // 推荐评论
    "display_info", // 二楼
    "extend_info", // 拓展卡片
    "floating_button", // 悬浮购物车按钮
    "follow_data", // 关注提醒
    "head_cards", // 超话投票
    "highlight", // 二楼
    "interaction_extra_info", // ai评论
    "page_alerts", // 超话新帖 新用户通知
    "reward_info", // 公益赞赏
    "source_tag_struct", // 二楼
    "top_cards", // 大家都在搜
  ];
  if (obj?.extend) {
    item.forEach((i) => {
      delete obj.extend[i];
    });
  }
  if (obj?.detailInfo?.extend) {
    item.forEach((i) => {
      delete obj.detailInfo.extend[i];
    });
  }
  if (obj?.extend?.custom_action_list?.length > 0) {
    let newActions = [];
    for (let item of obj?.extend.custom_action_list) {
      let type = item.type;
      let add = itemMenusConfig[type];
      if (type === "mblog_menus_copy_url") {
        newActions.unshift(item);
      } else if (add) {
        newActions.push(item);
      }
    }
    obj.extend.custom_action_list = newActions;
  }
  if (obj?.extend?.has_common_struct) {
    obj.extend.has_common_struct = false; // 商品橱窗
  }
  if (obj?.extend?.enable_comment_guide) {
    obj.extend.enable_comment_guide = false; // 评论指引
  }

  // 新版 微博详情页
  if (obj?.pageHeader?.data?.items?.length > 0) {
    let newItems = [];
    for (let item of obj.pageHeader.data.items) {
      if (item?.data?.card_type === 236 && item?.category === "wboxcard") {
        // 底部横版广告
        continue;
      } else if (item?.data?.card_type === 248 && item?.data?.itemid === "top_searching") {
        // 大家都在搜
        continue;
      } else if (item?.data?.card_type === 227) {
        // 铁粉互动
        continue;
      } else if (item?.category === "group" && item?.type === "vertical") {
        // 相关视频 博主好物种草
        continue;
      } else {
        newItems.push(item);
      }
    }
    obj.pageHeader.data.items = newItems;
  }
  if (obj?.detailInfo?.status?.reward_info) {
    // 赞赏信息
    delete obj.detailInfo.status.reward_info;
  }
} else if (url.includes("/2/statuses/container_detail_comment")) {
  // 新版 微博评论区
  if (obj?.items?.length > 0) {
    let newItems = [];
    for (let item of obj.items) {

      if (item?.type === "comment_header_tip") {
        // 拉黑数量提示
        continue;
      }

      if (item?.type === "separator") {
        if (item?.data?.actionName) {
          if (["全部评论", "暂无评论"].some(s => item.data.actionName.includes(s))) {
            continue;
          }
        }
      }

      if (item?.category === "feed") {
        continue; // 过滤信息流
      }

      if (item?.data) {
        if (!isAd(item?.data)) {
          if (item?.data?.comment_bubble) {
            delete item.data.comment_bubble; // 评论气泡
          }
          if (item?.data?.comment_bullet_screens_message) {
            delete item.data.comment_bullet_screens_message; // 评论弹幕
          }
          if (item?.data?.hot_icon) {
            delete item.data.hot_icon; // 热评小图标 弹幕 首评
          }
          if (item?.data?.vip_button) {
            delete item.data.vip_button; // 会员气泡按钮
          }
          // 微博伪装评论
          if (item?.data?.user) {
            removeAvatar(item?.data); // 头像挂件,关注按钮
            if (/(超话社区|微博)/.test(item?.data?.user?.name)) {
              continue;
            }
          }

          if (item?.data?.wboxParam?.title) {
            if (item.data.wboxParam.title === "罗伯特总结") {
              continue;
            }
          }

          if (
            [
              "广告",
              "荐读",
              "评论总结",
              "推荐",
              "相关内容",
              "相关评论",
            ]?.includes(item?.data?.adType)
          ) {
            continue;
          }

          newItems.push(item);
        }
      }
    }

    obj.items = newItems;
  }
} else if (url.includes("/2/statuses/container_detail_forward")) {
  if (obj?.items?.length > 0) {
    let newItems = [];
    for (let item of obj.items) {
      if (item?.data) {
        if (!isAd(item?.data)) {
          if (
            [
              "广告",
              "荐读",
              "评论总结",
              "推荐",
              "相关内容",
              "相关评论",
            ]?.includes(item?.data?.adType)
          ) {
            continue;
          }
          newItems.push(item);
        }
      }
    }
    obj.items = newItems;
  }
}

$done({ body: JSON.stringify(obj) });

// 判断信息流
function isAd(data) {
  if (data?.mblogtypename === "广告") {
    return true;
  }
  if (data?.mblogtypename === "热推") {
    return true;
  }
  if (data?.readtimetype === "adMblog") {
    return true;
  }
  if (data?.promotion?.recommend === "广告") {
    return true;
  }
  if (data?.promotion?.recommend === "热推") {
    return true;
  }
  if (data?.promotion?.type?.includes("ad")) {
    return true;
  }
  if (data?.content_auth_info?.content_auth_title === "广告") {
    return true;
  }
  if (data?.content_auth_info?.content_auth_title === "热推") {
    return true;
  }
  if (data?.ads_material_info?.is_ads === true) {
    return true;
  }
  return false;
}

// 移除头像挂件,关注按钮
function removeAvatar(data) {
  if (data?.block_card_bg) {
    delete data.block_card_bg;
  }
  if (data?.buttons) {
    delete data.buttons;
  }
  if (data?.cardid) {
    delete data.cardid;
  }
  if (data?.icons) {
    delete data.icons;
  }
  if (data?.mblog_buttons) {
    delete data.mblog_buttons; // 转发按钮图标
  }
  if (data?.pic_bg_new) {
    delete data.pic_bg_new;
  }
  if (data?.user?.avatargj_id) {
    delete data.user.avatargj_id;
  }
  if (data?.user?.avatar_extend_info) {
    delete data.user.avatar_extend_info;
  }
  if (data?.user?.cardid) {
    delete data.user.cardid;
  }
  if (data?.user?.icons) {
    delete data.user.icons;
  }
  // if (data?.user?.mbtype) {
  //   delete data.user.mbtype; // 会员等级图标
  // }
}

// 微博详情页菜单配置
const itemMenusConfig = {
  creatortypeask: false, // 转发任务
  mblog_menus_apeal: true, // 申诉
  mblog_menus_avatar_widget: false, // 用此头像挂件
  mblog_menus_bullet_shield: true, // 屏蔽弹幕
  mblog_menus_card_bg: false, // 用此卡片背景
  mblog_menus_comment_manager: true, // 评论管理
  mblog_menus_copy_url: true, // 复制链接
  mblog_menus_custom: false, // 寄微博
  mblog_menus_delete: true, // 删除
  mblog_menus_edit: true, // 编辑
  mblog_menus_edit_history: true, // 编辑记录
  mblog_menus_edit_video: true, // 编辑视频
  mblog_menus_favorite: true, // 收藏
  mblog_menus_follow: true, // 关注
  mblog_menus_home: false, // 返回首页
  mblog_menus_long_picture: true, // 生成长图
  mblog_menus_modify_visible: true, // 设置分享范围
  mblog_menus_novelty: false, // 新鲜事投稿
  mblog_menus_open_reward: false, // 赞赏
  mblog_menus_popularize: false,
  mblog_menus_promote: false, // 推广
  mblog_menus_report: true, // 投诉
  mblog_menus_shield: true, // 屏蔽
  mblog_menus_sticking: true, // 置顶
  mblog_menus_video_feedback: false, // 播放反馈
  mblog_menus_video_later: false, // 可能是稍后再看
};
